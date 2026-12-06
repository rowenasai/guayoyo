import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validarDosis } from "../src/js/validaciones.js";

describe("validarDosis", () => {
  it("acepta dosis dentro del rango", () => {
    for (const dosis of [5, 18, 18.5, 60]) {
      assert.equal(validarDosis(dosis), null);
    }
  });

  it("acepta los límites exactos", () => {
    assert.equal(validarDosis(1), null);
    assert.equal(validarDosis(100), null);
  });

  it("rechaza dosis por debajo del mínimo", () => {
    for (const dosis of [0.99, 0, -5]) {
      assert.match(validarDosis(dosis), /mínima/);
    }
  });

  it("rechaza dosis por encima del máximo", () => {
    assert.match(validarDosis(100.1), /máxima/);
  });

  it("rechaza lo que no es un número finito", () => {
    for (const dosis of [NaN, Infinity, -Infinity, undefined, null, "18"]) {
      assert.match(validarDosis(dosis), /Introduce/);
    }
  });
});