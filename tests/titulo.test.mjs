import assert from "node:assert/strict";
import test from "node:test";
import { ehChamadaCaixaAlta } from "../src/lib/titulo.ts";

test("ehChamadaCaixaAlta reconhece chamada generica do Jersu", () => {
  assert.equal(ehChamadaCaixaAlta("VALE MUITO A PENA"), true);
  assert.equal(ehChamadaCaixaAlta("COM PREÇO INCRÍVEL"), true);
  assert.equal(ehChamadaCaixaAlta("JÁ MANDA PRO SEU AMIGO"), true);
});

test("ehChamadaCaixaAlta nao pega nome de produto", () => {
  assert.equal(ehChamadaCaixaAlta("Teclado Mecânico Gamer Redragon Fizz 60%"), false);
  assert.equal(ehChamadaCaixaAlta('Smart TV SEMP 32" Full HD Roku TV'), false);
  assert.equal(ehChamadaCaixaAlta("TV 32"), false);
});
