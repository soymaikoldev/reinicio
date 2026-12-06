// Correr con: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { mergeData } = require("../merge.js");

const dia = (n, u) => ({ c: [true, true, false, false, false, false].map((x, i) => i < n), peso: null, nota: "", u });

test("días marcados en el teléfono y en la PC se juntan", () => {
  const local = { cfg: { win: 12, u: 1 }, shop: { p: {}, d: {}, u: 1 }, dias: { "2026-12-06": dia(4, 10) } };
  const remote = { cfg: { win: 12, u: 1 }, shop: { p: {}, d: {}, u: 1 }, dias: { "2026-12-07": dia(5, 20) } };
  const m = mergeData(local, remote);
  assert.deepEqual(Object.keys(m.dias).sort(), ["2026-12-06", "2026-12-07"]);
});

test("el mismo día editado en los dos lados: gana la edición más reciente", () => {
  const local = { dias: { d: dia(6, 30) } };
  const remote = { dias: { d: dia(2, 20) } };
  assert.equal(mergeData(local, remote).dias.d.c.filter(Boolean).length, 6);
  assert.equal(mergeData({ dias: { d: dia(1, 10) } }, remote).dias.d.c.filter(Boolean).length, 2);
});

test("empate de fecha: gana GitHub", () => {
  const m = mergeData({ dias: { d: dia(1, 5) } }, { dias: { d: dia(3, 5) } });
  assert.equal(m.dias.d.c.filter(Boolean).length, 3);
});

test("ventana y compra: gana la más reciente; sin copia remota queda la local", () => {
  const m = mergeData({ cfg: { win: 13, u: 9 }, shop: { p: { huevos: 7 }, u: 1 }, dias: {} },
                     { cfg: { win: 12, u: 3 }, shop: { p: { huevos: 6.5 }, u: 4 }, dias: {} });
  assert.equal(m.cfg.win, 13);
  assert.equal(m.shop.p.huevos, 6.5);
  const solo = { cfg: { win: 11 }, dias: {} };
  assert.equal(mergeData(solo, null), solo);
});

test("el resultado no comparte objetos con las entradas", () => {
  const local = { dias: { d: dia(2, 9) } };
  const m = mergeData(local, { dias: {} });
  m.dias.d.c[5] = true;
  assert.equal(local.dias.d.c[5], false);
});
