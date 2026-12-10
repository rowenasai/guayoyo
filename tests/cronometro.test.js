import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Cronometro } from "../src/js/cronometro.js";


/* --- Utilidades de los tests --------------------------------------------- */

/**
 * Reloj falso que se controla a mano, para no esperar tiempo real.
 */
function crearRelojFalso(inicioMs = 0) {
  let ahora = inicioMs;
  return {
    ahora: () => ahora,
    avanzar: (ms) => { ahora += ms; },
    fijar: (ms) => { ahora = ms; },
  };
}


/* --- Cronometro ---------------------------------------------------------- */

describe("Cronometro", () => {
  it("empieza parado y en cero", () => {
    const cronometro = new Cronometro(crearRelojFalso().ahora);

    assert.equal(cronometro.enMarcha, false);
    assert.equal(cronometro.transcurridoMs, 0);
    assert.equal(cronometro.transcurridoSegundos, 0);
  });

  it("mide el tiempo desde que se inicia", () => {
    const reloj = crearRelojFalso(5000);
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(90_000);

    assert.equal(cronometro.enMarcha, true);
    assert.equal(cronometro.transcurridoMs, 90_000);
    assert.equal(cronometro.transcurridoSegundos, 90);
  });

  it("no cuenta el tiempo anterior a iniciar", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    reloj.avanzar(10_000);
    cronometro.iniciar();
    reloj.avanzar(2_000);

    assert.equal(cronometro.transcurridoMs, 2_000);
  });

  it("no se reinicia si se inicia dos veces", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(1_000);
    cronometro.iniciar();
    reloj.avanzar(500);

    assert.equal(cronometro.transcurridoMs, 1_500);
  });

  it("redondea los segundos hacia abajo", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(999);
    assert.equal(cronometro.transcurridoSegundos, 0);

    reloj.avanzar(1);
    assert.equal(cronometro.transcurridoSegundos, 1);
  });

  it("nunca devuelve un tiempo negativo si el reloj retrocede", () => {
    const reloj = crearRelojFalso(10_000);
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.fijar(4_000);

    assert.equal(cronometro.transcurridoMs, 0);
  });

  it("conserva el tiempo medido al pausar", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(10_000);
    cronometro.pausar();
    reloj.avanzar(5_000);

    assert.equal(cronometro.enMarcha, false);
    assert.equal(cronometro.transcurridoMs, 10_000);
  });

  it("continúa desde donde quedó, sin contar el tiempo en pausa", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(10_000);
    cronometro.pausar();
    reloj.avanzar(5_000);
    cronometro.iniciar();
    reloj.avanzar(3_000);

    assert.equal(cronometro.enMarcha, true);
    assert.equal(cronometro.transcurridoMs, 13_000);
  });

  it("acumula varias pausas", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(2_000);
    cronometro.pausar();
    reloj.avanzar(9_000);
    cronometro.iniciar();
    reloj.avanzar(3_000);
    cronometro.pausar();
    reloj.avanzar(7_000);
    cronometro.iniciar();
    reloj.avanzar(1_000);

    assert.equal(cronometro.transcurridoMs, 6_000);
  });

  it("no hace nada si se pausa sin haber iniciado", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.pausar();
    reloj.avanzar(4_000);

    assert.equal(cronometro.enMarcha, false);
    assert.equal(cronometro.transcurridoMs, 0);
  });

  it("no altera el tiempo si se pausa dos veces seguidas", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(6_000);
    cronometro.pausar();
    reloj.avanzar(2_000);
    cronometro.pausar();

    assert.equal(cronometro.transcurridoMs, 6_000);
  });

    it("vuelve a cero al reiniciar en marcha", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(8_000);
    cronometro.reiniciar();

    assert.equal(cronometro.enMarcha, false);
    assert.equal(cronometro.transcurridoMs, 0);
  });

  it("vuelve a cero al reiniciar en pausa", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(8_000);
    cronometro.pausar();
    cronometro.reiniciar();

    assert.equal(cronometro.enMarcha, false);
    assert.equal(cronometro.transcurridoMs, 0);
  });

  it("empieza a contar desde cero tras reiniciar", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.iniciar();
    reloj.avanzar(8_000);
    cronometro.reiniciar();
    reloj.avanzar(3_000);
    cronometro.iniciar();
    reloj.avanzar(2_000);

    assert.equal(cronometro.transcurridoMs, 2_000);
  });

  it("no hace nada al reiniciar un cronómetro nuevo", () => {
    const reloj = crearRelojFalso();
    const cronometro = new Cronometro(reloj.ahora);

    cronometro.reiniciar();
    reloj.avanzar(4_000);

    assert.equal(cronometro.enMarcha, false);
    assert.equal(cronometro.transcurridoMs, 0);
  });
});