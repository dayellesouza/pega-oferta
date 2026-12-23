import assert from "node:assert/strict";
import test from "node:test";
import { ehMensagemDeCupons } from "../src/lib/cupons.ts";

test("ehMensagemDeCupons pega mensagem so de cupons", () => {
  assert.equal(ehMensagemDeCupons("Cupons Mercado Livre"), true);
  assert.equal(ehMensagemDeCupons("NOVOS CUPONS ML"), true);
  assert.equal(ehMensagemDeCupons("Cupom Shopee"), true);
});

test("ehMensagemDeCupons nao pega produto com cupom no titulo", () => {
  assert.equal(ehMensagemDeCupons("Kit Elseve com cupom de desconto"), false);
  assert.equal(ehMensagemDeCupons("Air Fryer Britânia 5L"), false);
  assert.equal(ehMensagemDeCupons(""), false);
});
