// Rode com: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { extrairPrecos, extrairBonusTroca, precoConsideraTroca, extrairCondicaoPagamento } from "../src/lib/preco.ts";

/** [mensagem, preco, precoAntigo] */
const casos = [
  // Cashback com o valor antes da palavra
  ["Fone R$ 99,90 com R$ 10 de cashback", 99.9, null],
  ["Fone R$ 99,90 + R$ 10,00 em cashback", 99.9, null],
  ["R$ 10 cashback\nFone por R$ 99,90", 99.9, null],
  ["De R$ 199,90 por R$ 99,90 com R$ 10 de cashback", 99.9, 199.9],
  ["Fone R$ 99,90 com cashback de R$ 10", 99.9, null],
  ["Fone R$ 99,90 com cashback", 99.9, null],
  ["Fone 99,90 com R$ 10 de cashback", 0, null],

  // v1.2.3: parcela nao e preco
  ["R$ 199,90 ou 10x de R$ 19,99", 199.9, null],
  ["De R$ 299,90 por R$ 199,90", 199.9, 299.9],

  // v1.2.4: "frete gratis" nao leva o preco junto
  ["Frete grátis por R$ 99,90", 99.9, null],
  ["Frete grátis! Apenas R$ 49,90", 49.9, null],
  ["De R$ 199,90 com frete grátis por R$ 99,90", 99.9, 199.9],
  ["Fone R$ 99,90 frete grátis", 99.9, null],

  // Valor colado no frete continua sendo frete
  ["Fone R$ 99,90 + frete R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete: R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete de R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete - R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete fixo R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete sai por R$ 12,00", 99.9, null],

  // Relato do Robson (1.2.4): palavras entre "frete" e o valor
  ["Fone R$ 99,90 + frete a partir de R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 (frete para SP R$ 15,00)", 99.9, null],
  ["Fone R$ 99,90 + frete por R$ 12,00", 99.9, null],

  // Relato do Robson (1.2.4): preco na linha de baixo
  ["Fone com frete\nR$ 99,90", 99.9, null],
  ["Fone com frete grátis\nR$ 99,90", 99.9, null],

  // Pontuacao ou frete incluso no meio: o valor e o preco
  ["Frete rápido, por apenas R$ 99,90", 99.9, null],
  ["Fone com frete incluso R$ 99,90", 99.9, null],
  ["Frete grátis | Fone R$ 79,90", 79.9, null],

  // Minimo de compra do frete gratis nao e preco
  ["Fone R$ 59,90 (frete grátis acima de R$ 79)", 59.9, null],

  // Relato do Robson (1.4.0): tipo de frete + "por" e o preco, nao o frete
  ["Fone com frete Full por R$ 99,90", 99.9, null],
  ["Fone com frete Prime por R$ 99,90", 99.9, null],
  ["Fone com frete rápido por R$ 99,90", 99.9, null],
  ["Fone com frete FULL por R$ 99,90", 99.9, null],
  ["Fone com frete Full por apenas R$ 99,90", 99.9, null],
  ["Fone com frete Full por: R$ 99,90", 99.9, null],
  ["Fone com frete Full agora R$ 99,90", 99.9, null],
  ["Fone com frete expresso só R$ 99,90", 99.9, null],
  ["Fone com frete Full hoje por R$ 99,90", 99.9, null],
  ["Fone com frete Full por R$ 99,90 (10x de R$ 9,99)", 99.9, null],
  ["Fone com frete Full de R$ 149,90 por R$ 99,90", 99.9, 149.9],
  ["Fone com frete Full de ~R$ 149,90~ por *R$ 99,90*", 99.9, 149.9],
  ["Fone R$ 99,90 frete de R$ 12,00 para todo o Brasil", 99.9, null],
  ["De R$ 149,90 por R$ 99,90 com frete Prime", 99.9, 149.9],
  ["Fone com frete rápido por R$ 99,90 + frete R$ 12,00", 99.9, null],
  ["Fone com frete Prime por R$ 1.299,90", 1299.9, null],

  // Relato do Robson (1.4.0): mais de 4 palavras ou ":" entre "frete" e o valor do frete
  ["Fone R$ 99,90 + frete para o Rio de Janeiro R$ 15,00", 99.9, null],
  ["Fone R$ 99,90, frete para SP: a partir de R$ 15,00", 99.9, null],
  ["Fone R$ 99,90 + frete para o interior de São Paulo: R$ 15,00", 99.9, null],
  ["Fone R$ 99,90 + frete para Rio de Janeiro e Minas Gerais R$ 15,00", 99.9, null],
  ["Fone R$ 99,90 + frete p/ RJ - a partir de R$ 15,00", 99.9, null],
  ["Fone R$ 99,90 + frete para SP – R$ 15,00", 99.9, null],
  ["Fone R$ 99,90\nfrete para o Rio de Janeiro R$ 15,00", 99.9, null],
  ["De R$ 199,90 por R$ 99,90 + frete para o Rio de Janeiro R$ 15,00", 99.9, 199.9],
  ["Fone R$ 99,90 ou 10x de R$ 9,99 + frete para SP: a partir de R$ 15,00", 99.9, null],
  ["Fone R$ 1.299,90 + frete para o Rio de Janeiro R$ 15,00", 1299.9, null],
  ["Fone R$ 99,90 + frete para o interior de São Paulo a partir de R$ 15,00", 99.9, null],

  // Frete com verbo continua sendo frete
  ["Fone R$ 99,90 frete sai por apenas R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete fica por R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 frete custa R$ 12,00", 99.9, null],
  ["Fone R$ 99,90 + frete por apenas R$ 12,00", 99.9, null],

  // So tem o valor que parecia frete: ele e o preco (melhor que perder a oferta)
  ["Fone com frete para todo o Brasil R$ 99,90", 99.9, null],
  ["Fone com frete Full para todo o Brasil por R$ 99,90", 99.9, null],

  // Grupo espelhado sem R$ (Viih Promos): "~DE 39,42~ | *POR 24,58*"
  ["Downy 1,5L\n🔥 ~DE 39,42~ | *POR 24,58*", 24.58, 39.42],
  ["Perfume\n🔥 ~DE 257~ | *POR 194,12*", 194.12, 257],
  ["Perfume\n🔥 ~DE 599~ | *POR 246 no Pix*", 246, 599],
  ["Short\n🔥 ~DE 79,99~ | *POR 29,90*", 29.9, 79.99],
  ["Produto\n*POR 24,58*", 24.58, null],
  ["Kit\\n*POR 35,99 (11,99 cada)*", 35.99, null],
  ["Kit\\n*POR 42,65 no Pix*", 42.65, null],
  ["Kit\\n*A PARTIR DE 26,99*", 26.99, null],
  ["Kit\\n*POR 89,91 em 3x*", 89.91, null],
  ["Leve de 2 por 1 hoje", 0, null],

  // Bonus de troca nao e preco (relato Dayelle 18/12: S26 Ultra saiu "por R$ 1.500")
  ["Celular R$ 4.349 Considerando plano de Troca\nResgate cupom + Troca (Recebe R$1500 Extra)", 4349, null],
  ["Celular de R$ 5.999 por R$ 4.349 com bônus extra de R$ 500 na troca", 4349, 5999],
  ["Celular R$ 4.349 + R$ 1.500 extra na troca", 4349, null],

  // Sem valor nenhum continua sem preco
  ["Fone com frete Full, corre!", 0, null],
];

for (const [mensagem, preco, precoAntigo] of casos) {
  test(JSON.stringify(mensagem), () => {
    const r = extrairPrecos(mensagem);
    assert.equal(r.preco, preco);
    assert.equal(r.precoAntigo, precoAntigo);
  });
}

test("bonus de troca e condicao sao lidos para replicar na mensagem", () => {
  const texto = "Celular R$ 4.349 Considerando plano de Troca\nTroca (Recebe R$1500 Extra)";
  assert.equal(extrairBonusTroca(texto), 1500);
  assert.equal(precoConsideraTroca(texto), true);
  assert.equal(extrairBonusTroca("Fone R$ 99,90 frete grátis"), null);
  assert.equal(precoConsideraTroca("Fone R$ 99,90"), false);
});

test("condicao de pagamento e lida para replicar na mensagem", () => {
  assert.deepEqual(extrairCondicaoPagamento("🔥 ~DE 109~ | *POR 51,42 no Pix*"), ["no Pix"]);
  assert.deepEqual(extrairCondicaoPagamento("🚨 R$ 65\n💲 à vista"), ["à vista"]);
  assert.deepEqual(extrairCondicaoPagamento("🚨 R$ 986\n💲 9x sem juros"), ["parcelado em até 9x sem juros"]);
  assert.deepEqual(extrairCondicaoPagamento("🔥 *POR 239,99 em 6x*"), ["parcelado em até 6x"]);
  assert.deepEqual(extrairCondicaoPagamento("Fone R$ 99,90 frete grátis"), []);
});
