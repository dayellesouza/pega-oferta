/** Chamada generica em caixa alta (ex.: "VALE MUITO A PENA", "OFERTA SELECIONADA"):
 * nao e nome de produto; o produto vem na linha seguinte. */
export function ehChamadaCaixaAlta(texto: string): boolean {
  const letras = (texto || "").replace(/[^A-Za-zÀ-ÿ]/g, "");
  return letras.length >= 8 && letras === letras.toUpperCase();
}
