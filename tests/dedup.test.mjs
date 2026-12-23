// Rode com: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { chaveProdutoCanonico } from "../src/lib/produto-canonico.ts";

const urlMl =
  "https://www.mercadolivre.com.br/soundbar-jbl-cinema-21/p/MLB63738371?matt_word=daayindicapegaoferta&matt_tool=76917245";

test("mesmo produto de fontes diferentes tem a mesma chave canonica", () => {
  // Pechinchou grava hash proprio; o espelho grava mercadolivre:MLB...
  assert.equal(chaveProdutoCanonico("pechinchou:162957", urlMl), "mercadolivre:MLB63738371");
  assert.equal(chaveProdutoCanonico("mercadolivre:MLB63738371", urlMl), "mercadolivre:MLB63738371");
  assert.equal(chaveProdutoCanonico("mercadolivre:MLB63738371", ""), "mercadolivre:MLB63738371");
  assert.equal(
    chaveProdutoCanonico("pechinchou:200001", "https://www.mercadolivre.com.br/jogo-de-lencol-casal/up/MLBU3419246078"),
    "mercadolivre:MLBU3419246078"
  );
  assert.equal(chaveProdutoCanonico("mercadolivre:MLBU3419246078", ""), "mercadolivre:MLBU3419246078");
});

test("amazon e shopee tambem canonizam pelo id do produto", () => {
  assert.equal(
    chaveProdutoCanonico("promobit:999", "https://www.amazon.com.br/dp/B09X9KDZBB?tag=outra-20"),
    "amazon:B09X9KDZBB"
  );
  assert.equal(
    chaveProdutoCanonico("pechinchou:111", "https://shopee.com.br/Mouse-Pad-i.401435190.10898393830"),
    "shopee:10898393830"
  );
});

test("sem id de produto identificavel, chave vazia (nao bloqueia)", () => {
  assert.equal(chaveProdutoCanonico("pechinchou:162957", "https://www.pechinchou.com.br/oferta/162957"), "");
  assert.equal(chaveProdutoCanonico("", ""), "");
});
