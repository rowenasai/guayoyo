import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatearNumero,
  formatearGramos,
  formatearTiempo,
  formatearReloj,
} from "../src/js/formato.js";


/* --- formatearNumero ----------------------------------------------------- */

describe("formatearNumero", () => {
  it("usa coma decimal y un solo decimal", () => {
    assert.equal(formatearNumero(16.666666666666668), "16,7");
    assert.equal(formatearNumero(18.5), "18,5");
  });

  it("no añade decimales a los números enteros", () => {
    assert.equal(formatearNumero(300), "300");
    assert.equal(formatearNumero(0), "0");
  });

  it("redondea al décimo más cercano", () => {
    assert.equal(formatearNumero(16.64), "16,6");
    assert.equal(formatearNumero(16.66), "16,7");
  });
});


/* --- formatearGramos ----------------------------------------------------- */

describe("formatearGramos", () => {
  it("añade la unidad y usa el formato de número", () => {
    assert.equal(formatearGramos(300), "300 g");
    assert.equal(formatearGramos(16.666666666666668), "16,7 g");
  });
});


/* --- formatearTiempo ----------------------------------------------------- */

describe("formatearTiempo", () => {
  it("formatea minutos y segundos", () => {
    const casos = [
      [150, "2:30"],
      [75, "1:15"],
      [30, "0:30"],
      [70, "1:10"],
    ];

    for (const [segundos, esperado] of casos) {
      assert.equal(formatearTiempo(segundos), esperado, `formatearTiempo(${segundos})`);
    }
  });

  it("rellena los segundos con un cero cuando hace falta", () => {
    const casos = [
      [5, "0:05"],
      [61, "1:01"],
      [60, "1:00"],
    ];

    for (const [segundos, esperado] of casos) {
      assert.equal(formatearTiempo(segundos), esperado, `formatearTiempo(${segundos})`);
    }
  });

  it("devuelve 0:00 para cero segundos", () => {
    assert.equal(formatearTiempo(0), "0:00");
  });

  it("redondea los segundos al entero más cercano", () => {
    assert.equal(formatearTiempo(59.4), "0:59");
    assert.equal(formatearTiempo(59.6), "1:00");
  });

  it("no pasa a horas: los minutos siguen contando", () => {
    assert.equal(formatearTiempo(3599), "59:59");
    assert.equal(formatearTiempo(3600), "60:00");
  });

  it("falla con valores que no son segundos válidos", () => {
    for (const valor of [-1, NaN, Infinity, "150", undefined, null]) {
      assert.throws(() => formatearTiempo(valor), /segundos/);
    }
  });
});

/* --- formatearReloj ------------------------------------------------------ */

describe("formatearReloj", () => {
  it("usa dos cifras para los minutos y para los segundos", () => {
    const casos = [
      [0, "00:00"],
      [5, "00:05"],
      [30, "00:30"],
      [150, "02:30"],
    ];

    for (const [segundos, esperado] of casos) {
      assert.equal(formatearReloj(segundos), esperado, `formatearReloj(${segundos})`);
    }
  });

  it("deja que los minutos crezcan más allá de dos cifras", () => {
    assert.equal(formatearReloj(3600), "60:00");
    assert.equal(formatearReloj(6000), "100:00");
  });

  it("redondea igual que formatearTiempo", () => {
    assert.equal(formatearReloj(59.6), "01:00");
  });

  it("falla con valores que no son segundos válidos", () => {
    for (const valor of [-1, NaN, "150", undefined]) {
      assert.throws(() => formatearReloj(valor), /segundos/);
    }
  });
});