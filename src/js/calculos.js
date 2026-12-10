/* ==========================================================================
   Funciones puras de cálculo de la receta
   No tocan la pantalla ni el navegador: reciben datos y devuelven resultados.
   ========================================================================== */


/* --- Funciones auxiliares (internas, no se exportan) --------------------- */

/**
 * Lanza un error si la receta no tiene pasos.
 * La regla vive aquí, en un único sitio.
 */
function comprobarQueHayPasos(receta) {
  if (receta.pasos.length === 0) {
    throw new Error("La receta no tiene pasos");
  }
}

/**
 * Devuelve el último paso de la receta.
 */
function obtenerUltimoPaso(receta) {
  comprobarQueHayPasos(receta);
  return receta.pasos[receta.pasos.length - 1];
}


/* --- Funciones públicas -------------------------------------------------- */

/**
 * Devuelve el agua total de la receta, en gramos.
 * Es el agua acumulada del último paso.
 * @param {object} receta - Receta con dosis y pasos.
 * @returns {number} Gramos de agua.
 */
export function calcularAguaTotal(receta) {
  return obtenerUltimoPaso(receta).aguaHasta;
}

/**
 * Devuelve el ratio de la receta (gramos de agua por gramo de café).
 * Para 18 g de café y 300 g de agua, el ratio es 16,67 (se escribe 1:16,67).
 * @param {object} receta - Receta con dosis y pasos.
 * @returns {number} Ratio, sin redondear.
 */
export function calcularRatio(receta) {
  if (!(receta.dosis > 0)) {
    throw new Error("La dosis debe ser mayor que 0");
  }

  return calcularAguaTotal(receta) / receta.dosis;
}

/**
 * Devuelve cuántos gramos de agua se vierten en cada paso.
 * Se calcula por diferencia entre el agua acumulada de cada paso y la del anterior.
 * @param {object} receta - Receta con pasos.
 * @returns {number[]} Gramos de cada vertido, en el orden de los pasos.
 */
export function calcularVertidos(receta) {
  comprobarQueHayPasos(receta);

  return receta.pasos.map((paso, indice) => {
    const aguaAnterior = indice === 0 ? 0 : receta.pasos[indice - 1].aguaHasta;
    return paso.aguaHasta - aguaAnterior;
  });
}

/**
 * Devuelve el tiempo total de la receta, en segundos.
 * Es el tiempo acumulado del último paso.
 * @param {object} receta - Receta con pasos.
 * @returns {number} Segundos.
 */
export function calcularTiempoTotal(receta) {
  return obtenerUltimoPaso(receta).tiempoHasta;
}

/**
 * Devuelve una receta nueva escalada a otra dosis de café.
 * El agua y los tiempos se multiplican por el mismo factor y se redondean
 * a números enteros. Los tiempos, además, siempre aumentan al menos 1 s
 * de un paso al siguiente. La receta original no se modifica.
 * Escalar siempre desde la receta original, nunca desde una ya escalada.
 * @param {object} receta - Receta original.
 * @param {number} dosisNueva - Gramos de café, como número (no como texto).
 * @returns {object} Receta escalada.
 */
export function escalarReceta(receta, dosisNueva) {
  if (!Number.isFinite(dosisNueva) || dosisNueva <= 0) {
    throw new Error("La dosis nueva debe ser un número mayor que 0");
  }
  if (!(receta.dosis > 0)) {
    throw new Error("La dosis de la receta debe ser mayor que 0");
  }
  comprobarQueHayPasos(receta);

  const factor = dosisNueva / receta.dosis;
  let tiempoAnterior = 0;

  const pasos = receta.pasos.map((paso) => {
    const tiempoHasta = Math.max(
      Math.round(paso.tiempoHasta * factor),
      tiempoAnterior + 1
    );
    tiempoAnterior = tiempoHasta;

    return {
      ...paso,
      aguaHasta: Math.round(paso.aguaHasta * factor),
      tiempoHasta,
    };
  });

  return { ...receta, dosis: dosisNueva, pasos };
}

/**
 * Devuelve qué fracción de la receta lleva transcurrida, entre 0 y 1.
 * Si el tiempo transcurrido supera el total, devuelve 1.
 * @param {number} transcurridoMs - Milisegundos transcurridos.
 * @param {number} tiempoTotalSegundos - Duración de la receta, en segundos.
 * @returns {number} Progreso entre 0 y 1.
 */
export function calcularProgreso(transcurridoMs, tiempoTotalSegundos) {
  if (!Number.isFinite(transcurridoMs)) {
    throw new Error("El tiempo transcurrido debe ser un número");
  }
  if (!(tiempoTotalSegundos > 0)) {
    throw new Error("El tiempo total debe ser mayor que 0");
  }

  const progreso = transcurridoMs / (tiempoTotalSegundos * 1000);
  return Math.min(1, Math.max(0, progreso));
}

/**
 * Devuelve el índice del paso en el que se encuentra la preparación.
 * Un paso termina en su tiempoHasta: en ese instante exacto empieza el siguiente.
 * Requiere que tiempoHasta aumente de un paso al siguiente.
 * @param {object} receta - Receta con pasos.
 * @param {number} transcurridoMs - Milisegundos transcurridos.
 * @returns {number|null} Índice del paso actual, o null si la receta ha terminado.
 */
export function encontrarPasoActual(receta, transcurridoMs) {
  comprobarQueHayPasos(receta);

  if (!Number.isFinite(transcurridoMs) || transcurridoMs < 0) {
    throw new Error("El tiempo transcurrido debe ser un número mayor o igual que 0");
  }

  const indice = receta.pasos.findIndex(
    (paso) => transcurridoMs < paso.tiempoHasta * 1000
  );

  return indice === -1 ? null : indice;
}

/**
 * Devuelve el arco que le corresponde a cada paso en el anillo de la rueda.
 * El anillo mide 100 unidades y el tiempo se reparte a lo largo de él.
 * A cada tramo se le quita la mitad del hueco por cada lado, de modo que
 * entre dos tramos vecinos (y entre el último y el primero) queda un hueco.
 * En los pasos muy cortos el hueco se limita al 40 % de su largo.
 * @param {object} receta - Receta con pasos.
 * @param {number} hueco - Hueco entre tramos, en unidades del anillo (0 a 100).
 * @returns {{inicio: number, longitud: number}[]} Un tramo por paso.
 */
export function calcularTramos(receta, hueco) {
  comprobarQueHayPasos(receta);

  if (!Number.isFinite(hueco) || hueco < 0) {
    throw new Error("El hueco debe ser un número mayor o igual que 0");
  }

  const total = calcularTiempoTotal(receta);
  if (!(total > 0)) {
    throw new Error("El tiempo total debe ser mayor que 0");
  }

  let tiempoAnterior = 0;

  return receta.pasos.map((paso) => {
    const duracion = paso.tiempoHasta - tiempoAnterior;
    if (!(duracion > 0)) {
      throw new Error("Los tiempos de la receta deben aumentar de un paso al siguiente");
    }

    const inicio = (tiempoAnterior * 100) / total;
    const longitud = (duracion * 100) / total;
    tiempoAnterior = paso.tiempoHasta;

    const mitadHueco = Math.min(hueco, longitud * 0.4) / 2;
    return { inicio: inicio + mitadHueco, longitud: longitud - 2 * mitadHueco };
  });
}

/**
 * Devuelve cuánto de un tramo está relleno, dado el punto del anillo
 * por el que va el progreso.
 * @param {{inicio: number, longitud: number}} tramo
 * @param {number} posicion - Punto del anillo, entre 0 y 100.
 * @returns {number} Largo relleno, entre 0 y la longitud del tramo.
 */
export function calcularRelleno(tramo, posicion) {
  if (!Number.isFinite(posicion)) {
    throw new Error("La posición debe ser un número");
  }

  return Math.min(tramo.longitud, Math.max(0, posicion - tramo.inicio));
}