import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calcularAguaTotal,
  calcularRatio,
  calcularVertidos,
  calcularTiempoTotal,
  escalarReceta,
  calcularProgreso,
  encontrarPasoActual,
  calcularTramos,
  calcularRelleno
} from "../src/js/calculos.js";


/* --- Utilidades de los tests --------------------------------------------- */

/**
 * Devuelve una receta nueva cada vez, para que los tests sean independientes.
 */
function crearReceta() {
  return {
    dosis: 18,
    temperatura: 88,
    molienda: "media fina",
    pasos: [
      { nombre: "Bloom", aguaHasta: 50, tiempoHasta: 30, instruccion: "Vierte generando turbulencia" },
      { nombre: "Primer vertido", aguaHasta: 150, tiempoHasta: 75, instruccion: "Vierte en círculos" },
      { nombre: "Segundo vertido", aguaHasta: 300, tiempoHasta: 150, instruccion: "Vierte lentamente" },
    ],
  };
}

/**
 * Comprueba que dos decimales son iguales con una pequeña tolerancia.
 */
function casiIgual(real, esperado, tolerancia = 1e-9) {
  assert.ok(
    Math.abs(real - esperado) < tolerancia,
    `Esperado ${esperado}, recibido ${real}`
  );
}


/* --- calcularAguaTotal --------------------------------------------------- */

describe("calcularAguaTotal", () => {
  it("devuelve el agua acumulada del último paso", () => {
    assert.equal(calcularAguaTotal(crearReceta()), 300);
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => calcularAguaTotal(receta), /no tiene pasos/);
  });
});


/* --- calcularRatio ------------------------------------------------------- */

describe("calcularRatio", () => {
  it("divide el agua total entre la dosis", () => {
    casiIgual(calcularRatio(crearReceta()), 300 / 18);
  });

  it("da un ratio exacto con números redondos", () => {
    const receta = { ...crearReceta(), dosis: 20 };
    assert.equal(calcularRatio(receta), 15);
  });

  it("falla si la dosis no es mayor que 0", () => {
    for (const dosis of [0, -5, undefined]) {
      const receta = { ...crearReceta(), dosis };
      assert.throws(() => calcularRatio(receta), /dosis debe ser mayor que 0/);
    }
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => calcularRatio(receta), /no tiene pasos/);
  });
});


/* --- calcularVertidos ---------------------------------------------------- */

describe("calcularVertidos", () => {
  it("resta el agua acumulada del paso anterior", () => {
    assert.deepEqual(calcularVertidos(crearReceta()), [50, 100, 150]);
  });

  it("devuelve un solo vertido si hay un solo paso", () => {
    const receta = crearReceta();
    receta.pasos = [receta.pasos[0]];
    assert.deepEqual(calcularVertidos(receta), [50]);
  });

  it("no modifica la receta", () => {
    const receta = crearReceta();
    const copia = structuredClone(receta);
    calcularVertidos(receta);
    assert.deepEqual(receta, copia);
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => calcularVertidos(receta), /no tiene pasos/);
  });
});


/* --- calcularTiempoTotal ------------------------------------------------- */

describe("calcularTiempoTotal", () => {
  it("devuelve el tiempo acumulado del último paso", () => {
    assert.equal(calcularTiempoTotal(crearReceta()), 150);
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => calcularTiempoTotal(receta), /no tiene pasos/);
  });
});


/* --- escalarReceta ------------------------------------------------------- */

describe("escalarReceta", () => {
  it("duplica el agua y los tiempos al duplicar la dosis", () => {
    const escalada = escalarReceta(crearReceta(), 36);

    assert.equal(escalada.dosis, 36);
    assert.deepEqual(escalada.pasos.map((p) => p.aguaHasta), [100, 300, 600]);
    assert.deepEqual(escalada.pasos.map((p) => p.tiempoHasta), [60, 150, 300]);
  });

  it("devuelve una receta equivalente si la dosis no cambia", () => {
    const receta = crearReceta();
    assert.deepEqual(escalarReceta(receta, 18), receta);
  });

  it("redondea el agua y los tiempos a números enteros", () => {
    const escalada = escalarReceta(crearReceta(), 20);

    assert.deepEqual(escalada.pasos.map((p) => p.aguaHasta), [56, 167, 333]);
    assert.deepEqual(escalada.pasos.map((p) => p.tiempoHasta), [33, 83, 167]);
  });

  it("mantiene los tiempos estrictamente crecientes con una dosis diminuta", () => {
    const tiempos = escalarReceta(crearReceta(), 0.1).pasos.map((p) => p.tiempoHasta);

    assert.deepEqual(tiempos, [1, 2, 3]);
    for (let i = 1; i < tiempos.length; i++) {
      assert.ok(tiempos[i] > tiempos[i - 1]);
    }
  });

  it("conserva nombre, instrucción, temperatura y molienda", () => {
    const escalada = escalarReceta(crearReceta(), 36);

    assert.equal(escalada.temperatura, 88);
    assert.equal(escalada.molienda, "media fina");
    assert.equal(escalada.pasos[0].nombre, "Bloom");
    assert.equal(escalada.pasos[0].instruccion, "Vierte generando turbulencia");
  });

  it("no modifica la receta original", () => {
    const receta = crearReceta();
    const copia = structuredClone(receta);
    escalarReceta(receta, 36);
    assert.deepEqual(receta, copia);
  });

  it("falla si la dosis nueva no es un número mayor que 0", () => {
    for (const dosis of [0, -5, "18", NaN, Infinity, undefined]) {
      assert.throws(() => escalarReceta(crearReceta(), dosis), /dosis nueva/);
    }
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => escalarReceta(receta, 20), /no tiene pasos/);
  });

  it("falla si la dosis de la receta no es mayor que 0", () => {
    const receta = { ...crearReceta(), dosis: 0 };
    assert.throws(() => escalarReceta(receta, 20), /dosis de la receta/);
  });
});

/* --- calcularProgreso ---------------------------------------------------- */

describe("calcularProgreso", () => {
  it("devuelve 0 al empezar", () => {
    assert.equal(calcularProgreso(0, 150), 0);
  });

  it("devuelve la fracción transcurrida del tiempo total", () => {
    assert.equal(calcularProgreso(75_000, 150), 0.5);
    assert.equal(calcularProgreso(37_500, 150), 0.25);
    assert.equal(calcularProgreso(150_000, 150), 1);
  });

  it("avanza de forma continua dentro de un mismo segundo", () => {
    assert.equal(calcularProgreso(1_500, 3), 0.5);
  });

  it("no pasa de 1 aunque el tiempo siga corriendo", () => {
    assert.equal(calcularProgreso(200_000, 150), 1);
  });

  it("no baja de 0", () => {
    assert.equal(calcularProgreso(-500, 150), 0);
  });

  it("falla si el tiempo total no es mayor que 0", () => {
    for (const total of [0, -10, NaN, undefined]) {
      assert.throws(() => calcularProgreso(1000, total), /tiempo total/);
    }
  });

  it("falla si el tiempo transcurrido no es un número", () => {
    for (const ms of [NaN, Infinity, "1000", undefined]) {
      assert.throws(() => calcularProgreso(ms, 150), /tiempo transcurrido/);
    }
  });
});

/* --- encontrarPasoActual ------------------------------------------------- */

describe("encontrarPasoActual", () => {
  it("devuelve el primer paso al empezar", () => {
    assert.equal(encontrarPasoActual(crearReceta(), 0), 0);
  });

  it("cambia de paso exactamente cuando termina el anterior", () => {
    const casos = [
      [29_999, 0],
      [30_000, 1],
      [74_999, 1],
      [75_000, 2],
      [149_999, 2],
    ];

    for (const [ms, esperado] of casos) {
      assert.equal(encontrarPasoActual(crearReceta(), ms), esperado, `${ms} ms`);
    }
  });

  it("devuelve null cuando la receta ha terminado, y después", () => {
    assert.equal(encontrarPasoActual(crearReceta(), 150_000), null);
    assert.equal(encontrarPasoActual(crearReceta(), 500_000), null);
  });

  it("funciona con un solo paso", () => {
    const receta = crearReceta();
    receta.pasos = [receta.pasos[0]];

    assert.equal(encontrarPasoActual(receta, 10_000), 0);
    assert.equal(encontrarPasoActual(receta, 30_000), null);
  });

  it("funciona con una receta escalada", () => {
    const escalada = escalarReceta(crearReceta(), 36);   // tiempos: 60, 150, 300

    assert.equal(encontrarPasoActual(escalada, 59_999), 0);
    assert.equal(encontrarPasoActual(escalada, 60_000), 1);
    assert.equal(encontrarPasoActual(escalada, 300_000), null);
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => encontrarPasoActual(receta, 0), /no tiene pasos/);
  });

  it("falla si el tiempo transcurrido no es válido", () => {
    for (const ms of [-1, NaN, Infinity, "1000", undefined]) {
      assert.throws(() => encontrarPasoActual(crearReceta(), ms), /tiempo transcurrido/);
    }
  });
});

/* --- calcularTramos ------------------------------------------------------ */

describe("calcularTramos", () => {
  it("reparte el anillo en proporción a la duración de cada paso", () => {
    const tramos = calcularTramos(crearReceta(), 0);
    const esperado = [
      { inicio: 0, longitud: 20 },
      { inicio: 20, longitud: 30 },
      { inicio: 50, longitud: 50 },
    ];

    assert.equal(tramos.length, 3);
    tramos.forEach((tramo, i) => {
      casiIgual(tramo.inicio, esperado[i].inicio);
      casiIgual(tramo.longitud, esperado[i].longitud);
    });
  });

  it("deja un hueco entre tramos, también entre el último y el primero", () => {
    const tramos = calcularTramos(crearReceta(), 2);
    const esperado = [
      { inicio: 1, longitud: 18 },
      { inicio: 21, longitud: 28 },
      { inicio: 51, longitud: 48 },
    ];

    tramos.forEach((tramo, i) => {
      casiIgual(tramo.inicio, esperado[i].inicio);
      casiIgual(tramo.longitud, esperado[i].longitud);
    });

    for (let i = 1; i < tramos.length; i++) {
      const finAnterior = tramos[i - 1].inicio + tramos[i - 1].longitud;
      casiIgual(tramos[i].inicio - finAnterior, 2);
    }

    const ultimo = tramos[tramos.length - 1];
    casiIgual(100 - (ultimo.inicio + ultimo.longitud) + tramos[0].inicio, 2);
  });

  it("reduce el hueco en los tramos muy cortos para que no desaparezcan", () => {
    const receta = crearReceta();
    receta.pasos = [
      { ...receta.pasos[0], tiempoHasta: 1 },
      { ...receta.pasos[1], tiempoHasta: 100 },
    ];

    const [corto, largo] = calcularTramos(receta, 2);

    casiIgual(corto.inicio, 0.2);
    casiIgual(corto.longitud, 0.6);
    casiIgual(largo.inicio, 2);
    casiIgual(largo.longitud, 97);
  });

  it("funciona con un solo paso", () => {
    const receta = crearReceta();
    receta.pasos = [receta.pasos[0]];

    const [tramo] = calcularTramos(receta, 0.8);

    casiIgual(tramo.inicio, 0.4);
    casiIgual(tramo.longitud, 99.2);
  });

  it("nunca solapa los tramos ni se sale del anillo", () => {
    const recetas = [
      crearReceta(),
      escalarReceta(crearReceta(), 0.1),
      escalarReceta(crearReceta(), 36),
    ];

    for (const receta of recetas) {
      let finAnterior = 0;

      for (const tramo of calcularTramos(receta, 0.8)) {
        assert.ok(tramo.longitud > 0);
        assert.ok(tramo.inicio >= finAnterior);
        finAnterior = tramo.inicio + tramo.longitud;
      }

      assert.ok(finAnterior <= 100);
    }
  });

  it("falla si la receta no tiene pasos", () => {
    const receta = { ...crearReceta(), pasos: [] };
    assert.throws(() => calcularTramos(receta, 0.8), /no tiene pasos/);
  });

  it("falla si los tiempos no aumentan de un paso al siguiente", () => {
    const repetido = crearReceta();
    repetido.pasos[1].tiempoHasta = 30;
    assert.throws(() => calcularTramos(repetido, 0.8), /aumentar/);

    const sinDuracion = crearReceta();
    sinDuracion.pasos = [{ ...sinDuracion.pasos[0], tiempoHasta: 0 }];
    assert.throws(() => calcularTramos(sinDuracion, 0.8), /tiempo total/);
  });

  it("falla si el hueco no es válido", () => {
    for (const hueco of [-1, NaN, "1", undefined]) {
      assert.throws(() => calcularTramos(crearReceta(), hueco), /hueco/);
    }
  });
});


/* --- calcularRelleno ----------------------------------------------------- */

describe("calcularRelleno", () => {
  const tramo = { inicio: 20, longitud: 30 };

  it("devuelve 0 mientras el progreso no ha llegado al tramo", () => {
    assert.equal(calcularRelleno(tramo, 10), 0);
    assert.equal(calcularRelleno(tramo, 20), 0);
  });

  it("devuelve lo avanzado dentro del tramo", () => {
    assert.equal(calcularRelleno(tramo, 35), 15);
  });

  it("no pasa de la longitud del tramo", () => {
    assert.equal(calcularRelleno(tramo, 50), 30);
    assert.equal(calcularRelleno(tramo, 80), 30);
  });

  it("falla si la posición no es un número", () => {
    for (const posicion of [NaN, Infinity, "35", undefined]) {
      assert.throws(() => calcularRelleno(tramo, posicion), /posición/);
    }
  });
});