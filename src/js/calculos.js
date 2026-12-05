/**
 * Devuelve el agua total de la receta, en gramos.
 * El agua total es el agua acumulada del último paso.
 * @param {object} receta - Receta con dosis y pasos.
 * @returns {number} Gramos de agua.
 */
export function calcularAguaTotal(receta) {
  if (receta.pasos.length === 0) {
    throw new Error("La receta no tiene pasos");
  }

  const ultimoPaso = receta.pasos[receta.pasos.length - 1];
  return ultimoPaso.aguaHasta;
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