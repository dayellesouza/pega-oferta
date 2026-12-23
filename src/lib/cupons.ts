/**
 * Mensagem que e so cupons (ex.: "Cupons Mercado Livre", "NOVOS CUPONS ML"):
 * nao e produto; os valores lidos sao limites dos cupons, nao preco.
 * Produto de verdade com "cupom" no meio do titulo nao cai aqui.
 */
export function ehMensagemDeCupons(titulo: string): boolean {
  const t = (titulo || "").trim();
  if (/\bcupons\b/i.test(t)) return true;
  if (/^(novos?\s+)?cupom\b/i.test(t)) return true;
  return false;
}
