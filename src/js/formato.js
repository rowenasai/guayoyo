/* ==========================================================================
   Convierte valores en texto legible para mostrar
   Funciones puras: no tocan la pantalla.
   ========================================================================== */

const formatoNumero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });

/**
 * Formatea un número con coma decimal y como máximo un decimal.
 * @param {number} numero
 * @returns {string} Ej.: 16.666 → "16,7"; 300 → "300".
 */
export function formatearNumero(numero) {
  return formatoNumero.format(numero);
}

/**
 * Formatea una cantidad en gramos.
 * @param {number} gramos
 * @returns {string} Ej.: 300 → "300 g".
 */
export function formatearGramos(gramos) {
  return `${formatearNumero(gramos)} g`;
}

/**
 * Formatea una cantidad de segundos como minutos:segundos.
 * @param {number} segundos - Número mayor o igual que 0.
 * @returns {string} Ej.: 150 → "2:30"; 5 → "0:05".
 */
export function formatearTiempo(segundos) {
  if (!Number.isFinite(segundos) || segundos < 0) {
    throw new Error("Los segundos deben ser un número mayor o igual que 0");
  }

  const total = Math.round(segundos);
  const minutos = Math.floor(total / 60);
  const resto = total % 60;

  return `${minutos}:${String(resto).padStart(2, "0")}`;
}

/**
 * Formatea una cantidad de segundos como reloj, con minutos de dos cifras.
 * @param {number} segundos - Número mayor o igual que 0.
 * @returns {string} Ej.: 150 → "02:30"; 5 → "00:05".
 */
export function formatearReloj(segundos) {
  const [minutos, resto] = formatearTiempo(segundos).split(":");
  return `${minutos.padStart(2, "0")}:${resto}`;
}