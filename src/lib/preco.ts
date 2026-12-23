/**
 * Leitura do preco escrito na mensagem da oferta. Sem dependencias para poder ser testado
 * direto com `npm test` (tests/preco.test.mjs).
 */

export function parseNumeroBR(str: string): number {
  const limpo = str.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  const n = Number(limpo);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Frete: o valor que vem depois de "frete" na MESMA linha, com ate 12 palavras no meio
 * ("frete R$ 15", "frete: R$ 15", "frete a partir de R$ 12", "frete para o Rio de Janeiro R$ 15",
 * "frete para SP: a partir de R$ 15"). Dois-pontos e traco entre as palavras valem; virgula,
 * ponto, "!" e "|" fecham a frase ("Frete rapido, por R$ 99" e o preco). Nunca leva o valor da
 * linha de baixo nem frete gratis/incluso ("frete gratis por R$ 99" e o preco).
 */
const FRETE_GRATIS = /^(?:gr[aá]tis|gratuito|free|incluso|inclu[ií]do)$/i;
const RE_FRETE =
  /frete((?:(?:[ \t]*[:=\u2013-][ \t]*|[ \t]+)[A-Za-zÀ-ÿ0-9/]+){0,12})[ \t]*[:=\u2013-]?[ \t]*R\$\s*([\d.,]+)/gi;

/**
 * "por", "apenas", "so", "agora" e "hoje" anunciam o preco. Colados no frete ("frete por R$ 12")
 * ou depois de verbo ("frete sai por R$ 12") ainda falam do frete. Depois de outra palavra
 * ("frete Full por R$ 99", "frete Prime por R$ 99", "frete rapido por R$ 99") e o preco do produto.
 */
const ANUNCIA_PRECO = /^(?:por|apenas|s[oó]|agora|hoje)$/i;
const VERBO_DO_FRETE = /^(?:sai|saindo|fica|ficando|custa|custando|[eé]|est[aá]|vai|vem)$/i;

function falaDoFrete(meio: string): boolean {
  const palavras = meio.split(/[^A-Za-zÀ-ÿ0-9/]+/).filter(Boolean);
  if (palavras.some((p) => FRETE_GRATIS.test(p))) return false;
  return palavras.every(
    (p, i) => !ANUNCIA_PRECO.test(p) || i === 0 || VERBO_DO_FRETE.test(palavras[i - 1]) || ANUNCIA_PRECO.test(palavras[i - 1])
  );
}

/** Outros valores que nao sao o preco do produto: parcela, minimo de compra, cashback,
 *  bonus de troca ("Recebe R$1500 Extra" nao e o preco do celular). */
const VALOR_QUE_NAO_E_PRECO = new RegExp(
  `(?:\\d{1,2}\\s*x\\s*(?:de\\s*)?|parcelas?\\s+de\\s*|acima\\s+de\\s*|compras?\\s+(?:a\\s+partir\\s+)?de\\s*|m[ií]nimo\\s+(?:de\\s*)?|cashback\\s+(?:de\\s*)?|economi[az]e?\\s+(?:de\\s*)?|recebe\\s+|ganha\\s+|b[ôo]nus\\s+(?:extra\\s+)?(?:de\\s+)?|extra\\s+de\\s+)R\\$\\s*[\\d.,]+(?:\\s+extra)?|R\\$\\s*[\\d.,]+\\s+(?:extra|de\\s+b[ôo]nus)\\b`,
  "gi"
);

/** "R$ 10 de cashback", "R$ 10,00 em cashback", "R$ 10 cashback": o valor vem antes da palavra. */
const VALOR_DE_CASHBACK = /R\$\s*\d[\d.,]*[ \t]*(?:(?:de|em|no)[ \t]+)?cashback\b/gi;

/**
 * Bonus de troca anunciado na mensagem ("Troca (Recebe R$1500 Extra)",
 * "bônus extra de R$ 500 na troca"). Nao e preco: vira observacao replicada
 * na mensagem enviada, para a condicao nao se perder.
 */
export function extrairBonusTroca(texto: string): number | null {
  const padroes = [
    /(?:recebe|ganha)\s+R\$\s*([\d.,]+)\s+extra/i,
    /b[ôo]nus\s+(?:extra\s+)?(?:de\s+)?R\$\s*([\d.,]+)/i,
    /R\$\s*([\d.,]+)\s+extra\s+(?:na|com|de)\s+troca/i,
    /troca[^\n]{0,40}?R\$\s*([\d.,]+)\s+extra/i,
  ];
  for (const r of padroes) {
    const m = texto.match(r);
    if (m) {
      const v = parseNumeroBR(m[1]);
      if (v > 0) return v;
    }
  }
  return null;
}

/** O preco anunciado ja considera troca ("R$ 4.349 Considerando plano de Troca")? */
export function precoConsideraTroca(texto: string): boolean {
  return /considerando[^\n]{0,30}troca|com\s+(?:plano\s+de\s+)?troca|na\s+troca\s+do\s+(?:seu|antigo|usado)/i.test(texto);
}

const RE_VALOR = /R\$\s*(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)/i;

export function extrairPrecos(texto: string): {
  preco: number;
  precoAntigo: number | null;
  descontoPct: number | null;
} {
  const fretes: number[] = [];
  const semFrete = texto.replace(RE_FRETE, (inteiro, meio: string, valor: string, pos: number) => {
    if (!falaDoFrete(meio)) return inteiro;
    // "frete Full de R$ 149,90 por R$ 99,90": e o "de ... por" do produto, nao frete
    const depois = texto.slice(pos + inteiro.length);
    if (/(?:^|[^A-Za-zÀ-ÿ0-9])de$/i.test(meio) && /^[ \t]*~?[ \t]*\*?[ \t]*por\b/i.test(depois)) return inteiro;
    fretes.push(parseNumeroBR(valor));
    return " ";
  });
  const limpo = semFrete.replace(VALOR_DE_CASHBACK, " ").replace(VALOR_QUE_NAO_E_PRECO, " ");
  const comDesconto = (preco: number, antigo: number | null) => ({
    preco,
    precoAntigo: antigo && antigo > preco ? antigo : null,
    descontoPct: antigo && antigo > preco ? Math.round(((antigo - preco) / antigo) * 100) : null,
  });

  // "De R$ X por R$ Y" escrito na mensagem vale mais que qualquer chute
  const dePor = limpo.match(
    new RegExp(`\\bde\\s*:?\\s*~?${RE_VALOR.source}~?[\\s\\S]{0,40}?\\bpor\\s*:?\\s*\\*?${RE_VALOR.source}`, "i")
  );
  if (dePor) {
    const antigo = parseNumeroBR(dePor[1]);
    const preco = parseNumeroBR(dePor[2]);
    if (preco > 0) return comDesconto(preco, antigo);
  }

  // Grupos espelhados (ex.: Viih Promos) escrevem sem R$: "~DE 39,42~ | *POR 24,58*",
  // "~DE 599~ | *POR 246 no Pix*". So vale com DE e POR em maiusculas (formato do grupo),
  // para nao ler "de 2 por 1" ou quantidade como preco.
  const NUM = String.raw`(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)`;
  const dePorSemRs = limpo.match(
    new RegExp(String.raw`~?\s*DE\s*:?\s*${NUM}\s*~?\s*(?:\||\n|[-–—])?\s*\*?\s*POR\s*:?\s*${NUM}`)
  );
  if (dePorSemRs) {
    const antigo = parseNumeroBR(dePorSemRs[1]);
    const preco = parseNumeroBR(dePorSemRs[2]);
    if (preco > 0 && antigo > preco) return comDesconto(preco, antigo);
  }

  const encontrados: number[] = [];
  for (const m of limpo.matchAll(new RegExp(RE_VALOR.source, "gi"))) {
    const val = parseNumeroBR(m[1]);
    if (val > 0) encontrados.push(val);
  }
  if (encontrados.length === 0) {
    // "*POR 24,58*" sozinho, sem R$ e sem DE (formato de grupo espelhado)
    const soPor = limpo.match(
      new RegExp(
        String.raw`\*\s*(?:POR|A\s+PARTIR\s+DE)\s*:?\s*${NUM}\s*(?:no\s+pix|à\s+vista|a\s+vista|em\s+(?:até\s+)?\d{1,2}x)?\s*(?:\([^)]*\))?\s*\*`,
        "i"
      )
    );
    if (soPor) {
      const preco = parseNumeroBR(soPor[1]);
      if (preco > 0) return comDesconto(preco, null);
    }
    // So sobrou valor lido como frete ("Fone com frete para todo o Brasil R$ 99,90"): uma
    // mensagem de oferta sem preco nenhum e bem mais rara que esse frete ser o preco.
    const unico = fretes.find((v) => v > 0);
    return unico ? comDesconto(unico, null) : { preco: 0, precoAntigo: null, descontoPct: null };
  }
  if (encontrados.length === 1) return comDesconto(encontrados[0], null);

  // Varios valores sem "de/por": o menor e o atual e o maior o antigo, mas so se for um desconto
  // plausivel (ate 90%). Diferenca maior que isso e outra coisa (ex.: valor de outro produto).
  const sorted = [...encontrados].sort((a, b) => a - b);
  const preco = sorted[0];
  const antigo = sorted[sorted.length - 1];
  return comDesconto(preco, antigo > preco && preco >= antigo * 0.1 ? antigo : null);
}

/**
 * Condicao de pagamento anunciada na mensagem original, para replicar no envio:
 * "POR 51,42 no Pix", "💲 à vista", "POR 239,99 em 6x", "💲 9x sem juros".
 * Retorna rotulos curtos (ex.: ["no Pix"], ["parcelado em até 10x sem juros"]).
 */
export function extrairCondicaoPagamento(texto: string): string[] {
  const condicoes: string[] = [];
  if (/\b(?:no|via|pagando no|pagamento no)\s+pix\b/i.test(texto)) condicoes.push("no Pix");
  if (/\bno\s+dinheiro\b/i.test(texto)) condicoes.push("no dinheiro");
  else if (/à\s+vista|a\s+vista/i.test(texto)) condicoes.push("à vista");
  const parc =
    texto.match(/\bem\s+(?:at[eé]\s+)?(\d{1,2})\s*x\b/i) ||
    texto.match(/\b(\d{1,2})\s*x\s+(?:sem\s+juros|de\s+R\$)/i);
  if (parc) {
    const semJuros = /sem\s+juros/i.test(texto);
    condicoes.push(`parcelado em até ${parc[1]}x${semJuros ? " sem juros" : ""}`);
  } else if (/\bparcelad[oa]\b/i.test(texto)) {
    condicoes.push("parcelado");
  }
  return condicoes;
}
