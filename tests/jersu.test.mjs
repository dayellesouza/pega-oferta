import assert from "node:assert/strict";
import test from "node:test";
import { linkDoProdutoJersu } from "../src/lib/jersu.ts";

test("linkDoProdutoJersu pega o link da loja do JSON do produto", () => {
  assert.equal(
    linkDoProdutoJersu(JSON.stringify({ product: { id: 21608, link: "https://link.amazon/B02Ln9VeG" } })),
    "https://link.amazon/B02Ln9VeG",
  );
  assert.equal(
    linkDoProdutoJersu(JSON.stringify({ product: { link: " https://meli.la/abc " } })),
    "https://meli.la/abc",
  );
});

test("linkDoProdutoJersu devolve null sem link valido", () => {
  assert.equal(linkDoProdutoJersu("{}"), null);
  assert.equal(linkDoProdutoJersu(JSON.stringify({ product: { link: "javascript:alert(1)" } })), null);
  assert.equal(linkDoProdutoJersu("nao e json"), null);
});
