/**
 * Nota de 0 a 100 de uma oferta, para as outras redes publicarem so as boas.
 * Modulo puro (sem banco): a tela de regras e a esteira usam a mesma conta.
 */
export interface DadosNota {
  titulo: string;
  loja: string;
  preco: number;
  preco_antigo: number | null;
  desconto_pct: number | null;
  cupom: string;
  imagem_url: string;
}

export interface Nota {
  nota: number;
  /** De onde veio cada ponto, para a tela explicar a nota. */
  partes: Array<{ nome: string; pontos: number; max: number }>;
}

const LOJAS_GRANDES = new Set(["amazon", "mercadolivre", "magalu"]);
const LOJAS_MEDIAS = new Set(["shopee", "aliexpress"]);

/** Desconto da oferta: o informado ou o calculado pelo preco antigo. */
export function descontoDaOferta(o: Pick<DadosNota, "preco" | "preco_antigo" | "desconto_pct">): number {
  const informado = Number(o.desconto_pct) || 0;
  if (informado > 0) return Math.min(99, Math.round(informado));
  if (o.preco_antigo && o.preco > 0 && o.preco_antigo > o.preco) return Math.round((1 - o.preco / o.preco_antigo) * 100);
  return 0;
}

export function notaOferta(o: DadosNota): Nota {
  const desconto = descontoDaOferta(o);
  const titulo = (o.titulo || "").trim();
  const partes = [
    // 60% ou mais de desconto ja vale os 50 pontos
    { nome: "Desconto", pontos: Math.round((Math.min(desconto, 60) / 60) * 50), max: 50 },
    { nome: "Preço antigo confirmado", pontos: o.preco_antigo && o.preco > 0 && o.preco_antigo > o.preco ? 10 : 0, max: 10 },
    { nome: "Cupom", pontos: (o.cupom || "").trim() ? 10 : 0, max: 10 },
    { nome: "Foto", pontos: /^(https:\/\/|arquivo:)/i.test(o.imagem_url || "") ? 10 : 0, max: 10 },
    { nome: "Loja", pontos: LOJAS_GRANDES.has(o.loja) ? 10 : LOJAS_MEDIAS.has(o.loja) ? 5 : 0, max: 10 },
    { nome: "Título claro", pontos: titulo.length >= 15 && titulo.length <= 140 ? 10 : 0, max: 10 },
  ];
  return { nota: Math.min(100, partes.reduce((t, p) => t + p.pontos, 0)), partes };
}

/**
 * Nota para ordenar a fila: qualidade com penalidade por idade.
 * Fresca (ate 2h) nao perde nada; 2-6h perde 10; 6-12h perde 25.
 * Acima de 12h a expiracao da fila tira a oferta, entao aqui ela fica no fim.
 */
export function notaAjustadaFila(nota: number, idadeHoras: number): number {
  const idade = Number.isFinite(idadeHoras) && idadeHoras > 0 ? idadeHoras : 0;
  if (idade <= 2) return nota;
  if (idade <= 6) return nota - 10;
  if (idade <= 12) return nota - 25;
  return -1;
}
