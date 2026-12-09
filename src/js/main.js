/* ==========================================================================
   Conecta los datos y los cálculos con la pantalla
   ========================================================================== */

import { cafesEjemplo } from "./datos-ejemplo.js";
import {
  calcularAguaTotal,
  calcularTiempoTotal,
  escalarReceta,
} from "./calculos.js";
import { formatearGramos, formatearReloj, formatearTiempo } from "./formato.js";
import { validarDosis, DOSIS_MINIMA, DOSIS_MAXIMA } from "./validaciones.js";
import { Cronometro } from "./cronometro.js";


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
  reloj: obtener("tiempo"),
  pasoMetaAgua: obtener("paso-meta-agua"),
  botonIniciar: obtener("boton-iniciar"),
  dosis: obtener("receta-dosis"),
  errorDosis: obtener("error-dosis"),
  molienda: obtener("receta-molienda"),
  agua: obtener("receta-agua"),
  temperatura: obtener("receta-temperatura"),
  tiempo: obtener("receta-tiempo"),
};


/* --- Estado -------------------------------------------------------------- */

const estado = {
  cafe: null,          // café elegido, con su receta original (no se modifica)
  recetaActiva: null,  // receta de hoy: la original o una escalada.
                       // Es null mientras la dosis no sea válida.
  idAnimacion: null,   // identificador del bucle del reloj; null si no hay bucle
};

const cronometro = new Cronometro();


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
 * Muestra u oculta el aviso de error de la dosis.
 * @param {string|null} mensaje - El motivo del error, o null si no hay error.
 */
function mostrarErrorDosis(mensaje) {
  pantalla.errorDosis.textContent = mensaje ?? "";

  if (mensaje === null) {
    pantalla.dosis.removeAttribute("aria-invalid");
  } else {
    pantalla.dosis.setAttribute("aria-invalid", "true");
  }
}

/**
 * Muestra un café completo: título, dosis inicial y receta.
 * @param {object} cafe
 */
function mostrarCafe(cafe) {
  estado.cafe = cafe;
  estado.recetaActiva = cafe.receta;

  pantalla.cafeNombre.textContent = cafe.nombre;
  pantalla.cafeProductor.textContent = cafe.productor ?? "";
  pantalla.dosis.value = cafe.receta.dosis;
  mostrarErrorDosis(null);
  pantalla.botonIniciar.disabled = false;
  mostrarReceta(estado.recetaActiva);
}


/* --- Reloj ----------------------------------------------------------------- */

/**
 * Escribe el tiempo transcurrido en la rueda.
 * Solo toca la pantalla si el texto ha cambiado (una vez por segundo,
 * aunque el bucle corra 60 veces por segundo).
 */
function actualizarReloj() {
  const texto = formatearReloj(cronometro.transcurridoSegundos);

  if (pantalla.reloj.textContent !== texto) {
    pantalla.reloj.textContent = texto;
  }
}

/**
 * Un fotograma del bucle: actualiza el reloj y, si el cronómetro sigue
 * en marcha, pide el siguiente fotograma.
 */
function bucleReloj() {
  actualizarReloj();

  estado.idAnimacion = cronometro.enMarcha
    ? requestAnimationFrame(bucleReloj)
    : null;
}

/**
 * Arranca el bucle del reloj. Si ya hay uno en marcha, no arranca otro.
 */
function arrancarReloj() {
  if (estado.idAnimacion !== null) {
    return;
  }
  estado.idAnimacion = requestAnimationFrame(bucleReloj);
}


/* --- Interacción: dosis de hoy -------------------------------------------- */

/**
 * Recalcula la receta de hoy cuando cambia la dosis.
 * Escala siempre desde la receta original del café.
 * Si la dosis no es válida, avisa y no deja iniciar la preparación.
 */
function alCambiarDosis() {
  const dosis = pantalla.dosis.valueAsNumber;
  const error = validarDosis(dosis);

  mostrarErrorDosis(error);

  if (error !== null) {
    estado.recetaActiva = null;
    pantalla.agua.textContent = "-";
    pantalla.tiempo.textContent = "-";
    pantalla.botonIniciar.disabled = true;
    return;
  }

  estado.recetaActiva = escalarReceta(estado.cafe.receta, dosis);
  mostrarReceta(estado.recetaActiva);
  pantalla.botonIniciar.disabled = false;
}


/* --- Interacción: preparación ---------------------------------------------- */

/**
 * Arranca la preparación con la receta de hoy.
 */
function alIniciar() {
  if (estado.recetaActiva === null) {
    return;
  }

  cronometro.iniciar();
  arrancarReloj();
  pantalla.botonIniciar.disabled = true;
  pantalla.dosis.disabled = true;   // la dosis no se cambia a mitad de preparación
}


/* --- Arranque --------------------------------------------------------------- */

function iniciar() {
  pantalla.dosis.min = DOSIS_MINIMA;   // los límites salen de validaciones.js
  pantalla.dosis.max = DOSIS_MAXIMA;
  pantalla.pasoMetaAgua.textContent = "";   // vacío hasta que empiece la preparación

  mostrarCafe(cafesEjemplo[0]);
  actualizarReloj();
  pantalla.dosis.addEventListener("input", alCambiarDosis);
  pantalla.botonIniciar.addEventListener("click", alIniciar);
}

iniciar();