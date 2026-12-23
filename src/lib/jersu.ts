/** Link da loja guardado no JSON do produto do Jersu (campo product.link). */
export function linkDoProdutoJersu(jsonTexto: string): string | null {
  try {
    const link = JSON.parse(jsonTexto)?.product?.link;
    return typeof link === "string" && /^https?:\/\//i.test(link.trim()) ? link.trim() : null;
  } catch {
    return null;
  }
}
