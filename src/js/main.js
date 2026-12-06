/* ==========================================================================
   Conecta los datos y los cálculos con la pantalla
   ========================================================================== */

import { cafesEjemplo } from "./datos-ejemplo.js";
import { calcularAguaTotal, calcularTiempoTotal } from "./calculos.js";
import { formatearGramos, formatearTiempo } from "./formato.js";


/* --- Elementos de la pantalla -------------------------------------------- */

/**
 * Busca un elemento por su id y falla con un mensaje claro si no existe.
 */
function obtener(id) {
  const elemento = document.getElementById(id);
  if (!elemento) {
    throw new Error(`No existe en el HTML el elemento con id "${id}"`);
  }
  return elemento;
}

const pantalla = {
  cafeNombre: obtener("cafe-nombre"),
  cafeProductor: obtener("cafe-productor"),
  pasoMetaAgua: obtener("paso-meta-agua"),
  dosis: obtener("receta-dosis"),
  molienda: obtener("receta-molienda"),
  agua: obtener("receta-agua"),
  temperatura: obtener("receta-temperatura"),
  tiempo: obtener("receta-tiempo"),
};


/* --- Utilidades ------------------------------------------------------------ */

/**
 * Indica si un campo opcional tiene contenido.
 * El 0 cuenta como valor; null, undefined y el texto vacío, no.
 */
function hayValor(valor) {
  return valor !== null && valor !== undefined && String(valor).trim() !== "";
}

/**
 * Devuelve el valor como texto, o "-" si está vacío.
 */
function textoOGuion(valor) {
  return hayValor(valor) ? String(valor) : "-";
}


/* --- Mostrar datos en pantalla --------------------------------------------- */

/**
 * Muestra los datos de una receta (sin tocar el campo de la dosis).
 * @param {object} receta - La receta guardada o una escalada.
 */
function mostrarReceta(receta) {
  pantalla.molienda.textContent = textoOGuion(receta.molienda);
  pantalla.temperatura.textContent = hayValor(receta.temperatura)
    ? `${receta.temperatura} °C`
    : "-";
  pantalla.agua.textContent = formatearGramos(calcularAguaTotal(receta));
  pantalla.tiempo.textContent = `${formatearTiempo(calcularTiempoTotal(receta))} min`;
}

/**
 * Muestra un café completo: título, dosis inicial y receta.
 * @param {object} cafe
 */
function mostrarCafe(cafe) {
  pantalla.cafeNombre.textContent = cafe.nombre;
  pantalla.cafeProductor.textContent = cafe.productor ?? "";
  pantalla.dosis.value = cafe.receta.dosis;
  mostrarReceta(cafe.receta);
}


/* --- Arranque --------------------------------------------------------------- */

function iniciar() {
  const cafe = cafesEjemplo[0];

  pantalla.pasoMetaAgua.textContent = "";   // vacío hasta que empiece la preparación
  mostrarCafe(cafe);
}

iniciar();