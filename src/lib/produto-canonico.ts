/**
 * Identidade do produto na loja (ASIN, MLB, item Shopee/AliExpress), independente da fonte.
 * Fonte agregadora usa hash proprio (ex.: pechinchou:123) e o espelho usa mercadolivre:MLB...;
 * sem esta chave o mesmo produto entra e sai duas vezes. "" = nao deu para identificar.
 * Modulo puro (sem banco/rede) para poder testar isolado.
 */
export function chaveProdutoCanonico(hashDedup = "", url = ""): string {
  const u = url || "";
  const host = (() => {
    try {
      return new URL(u).hostname.toLowerCase();
    } catch {
      return "";
    }
  })();

  if (host.includes("mercadolivre") || host.includes("mercadolibre")) {
    const m = u.match(/(MLBU\d{7,14}|MLB-?\d{7,14})/i);
    if (m) return `mercadolivre:${m[1].replace("-", "").toUpperCase()}`;
  }
  if (host.includes("amazon")) {
    const m = u.match(/(?:\/dp\/|\/gp\/product\/|\/product\/)([A-Z0-9]{10})/i);
    if (m) return `amazon:${m[1].toUpperCase()}`;
  }
  if (host.includes("shopee")) {
    const m = u.match(/-i\.(\d+)\.(\d+)/) || u.match(/\/product\/(\d+)\/(\d+)/);
    if (m) return `shopee:${m[2]}`;
  }
  if (host.includes("aliexpress")) {
    const m = u.match(/\/item\/(\d+)\.html/);
    if (m) return `aliexpress:${m[1]}`;
  }

  if (/^(amazon:[A-Z0-9]{10}|mercadolivre:MLBU?\d{7,14}|shopee:\d+|aliexpress:\d+)$/.test(hashDedup || "")) {
    return hashDedup;
  }
  return "";
}
