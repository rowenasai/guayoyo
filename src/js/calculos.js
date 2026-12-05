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
    throw new Error("Añade una receta para preparar el café.");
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