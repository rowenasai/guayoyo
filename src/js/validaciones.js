/* ==========================================================================
   Reglas de validación de lo que escribe el usuario
   Funciones puras: no tocan la pantalla.
   ========================================================================== */

export const DOSIS_MINIMA = 1;    // gramos
export const DOSIS_MAXIMA = 100;  // gramos

/**
 * Comprueba si una dosis de café es válida.
 * @param {number} dosis - Gramos. Puede ser NaN si el campo está vacío.
 * @returns {string|null} El motivo del error, o null si la dosis es válida.
 */
export function validarDosis(dosis) {
  if (!Number.isFinite(dosis)) {
    return "Introduce la dosis de café en gramos";
  }
  if (dosis < DOSIS_MINIMA) {
    return `La dosis mínima es ${DOSIS_MINIMA} g`;
  }
  if (dosis > DOSIS_MAXIMA) {
    return `La dosis máxima es ${DOSIS_MAXIMA} g`;
  }
  return null;
}