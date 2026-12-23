// Rode com: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { notaOferta, descontoDaOferta, notaAjustadaFila } from "../src/lib/nota-oferta.ts";
import { classificarNichos } from "../src/lib/nichos.ts";

const base = {
  titulo: "Fone Bluetooth JBL Tune 520BT com Microfone",
  loja: "amazon",
  preco: 99.9,
  preco_antigo: 249.9,
  desconto_pct: 60,
  cupom: "JBL10",
  imagem_url: "https://m.media-amazon.com/foto.jpg",
};

test("oferta completa com 60% de desconto tira 100", () => {
  assert.equal(notaOferta(base).nota, 100);
});

test("desconto pesa metade da nota e para de crescer em 60%", () => {
  assert.equal(notaOferta({ ...base, desconto_pct: 90 }).nota, 100);
  const sem = notaOferta({ ...base, desconto_pct: 0, preco_antigo: null });
  assert.equal(sem.partes.find((p) => p.nome === "Desconto").pontos, 0);
  assert.equal(sem.nota, 40);
});

test("sem desconto informado, usa o preco antigo", () => {
  assert.equal(descontoDaOferta({ preco: 50, preco_antigo: 100, desconto_pct: null }), 50);
  assert.equal(descontoDaOferta({ preco: 50, preco_antigo: 40, desconto_pct: null }), 0);
});

test("oferta fraca fica abaixo do nivel Boas (60)", () => {
  const fraca = { titulo: "Kit", loja: "outra", preco: 10, preco_antigo: null, desconto_pct: 10, cupom: "", imagem_url: "" };
  assert.ok(notaOferta(fraca).nota < 60);
});

test("Shopee e AliExpress valem metade da loja", () => {
  assert.equal(notaOferta({ ...base, loja: "shopee" }).nota, 95);
});

test("nicho Brinquedos pega brinquedo e continua em Bebes", () => {
  const n = classificarNichos("LEGO City Caminhão de Bombeiros 60374");
  assert.ok(n.includes("brinquedos"));
  assert.ok(classificarNichos("Boneca Barbie Fashionista").includes("brinquedos"));
  assert.ok(classificarNichos("Brinquedo educativo infantil").includes("bebes"));
  assert.ok(!classificarNichos("Controle remoto para ar condicionado").includes("brinquedos"));
  assert.ok(!classificarNichos("Pistola Fixação Finca Pino").includes("brinquedos"));
});

test("fila hibrida penaliza idade sem enterrar oferta excelente", () => {
  assert.equal(notaAjustadaFila(90, 1), 90);
  assert.equal(notaAjustadaFila(90, 2), 90);
  assert.equal(notaAjustadaFila(90, 4), 80);
  assert.equal(notaAjustadaFila(90, 8), 65);
  assert.equal(notaAjustadaFila(90, 13), -1);
  // Excelente de 4h ainda vence novidade fraca; velha de 10h, nao.
  assert.ok(notaAjustadaFila(90, 4) > notaAjustadaFila(62, 0.1));
  assert.ok(notaAjustadaFila(80, 10) < notaAjustadaFila(62, 0.1));
});
