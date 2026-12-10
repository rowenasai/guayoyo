/* ==========================================================================
   Conecta los datos y los cálculos con la pantalla
   ========================================================================== */
   
import { cafesEjemplo } from "./datos-ejemplo.js";
import {
  calcularAguaTotal,
  calcularProgreso,
  calcularTiempoTotal,
  calcularTramos,
  encontrarPasoActual,
  escalarReceta,
} from "./calculos.js";
import { formatearGramos, formatearReloj, formatearTiempo } from "./formato.js";
import { validarDosis, DOSIS_MINIMA, DOSIS_MAXIMA } from "./validaciones.js";
import { Cronometro } from "./cronometro.js";
import { Rueda } from "./rueda.js";


/* --- Constantes ------------------------------------------------------------ */

const ETIQUETA_INICIAR = "Iniciar preparación";
const ETIQUETA_REANUDAR = "Reanudar preparación";
const TEXTO_FINAL = "Final";
const HUECO_ENTRE_TRAMOS = 0.8;   // en unidades del anillo (el anillo mide 100)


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
  rueda: obtener("rueda"),
  tramos: obtener("rueda-tramos"),
  pasoNombre: obtener("paso-nombre"),
  reloj: obtener("tiempo"),
  pasoInstruccion: obtener("paso-instruccion"),
  pasoMetaAgua: obtener("paso-meta-agua"),
  botonIniciar: obtener("boton-iniciar"),
  botonPausar: obtener("boton-pausar"),
  botonTerminar: obtener("boton-terminar"),
  dialogoTerminar: obtener("dialogo-terminar"),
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
  fase: "preparada",   // "preparada" | "enMarcha" | "pausada"
  indicePaso: undefined, // paso actual: undefined = aún sin calcular,
                         // número = índice del paso,
                         // null = la receta ha acabado (el reloj sigue)
  idAnimacion: null,   // identificador del bucle del reloj; null si no hay bucle
};

const cronometro = new Cronometro();
const rueda = new Rueda(pantalla.tramos);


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
 * Muestra en la rueda el nombre, la instrucción y la meta de agua de un paso.
 * Es el único sitio que escribe estos tres textos.
 * El orden importa: el lector de pantalla anuncia primero la instrucción
 * y después la meta de agua.
 * @param {number|null|undefined} indice - Índice del paso; null si la receta
 *   ha acabado; undefined si aún no ha empezado.
 */
function mostrarPaso(indice) {
  pantalla.rueda.classList.toggle("rueda--terminada", indice === null);

  if (indice === undefined) {
    pantalla.pasoNombre.textContent = "";
    pantalla.pasoInstruccion.textContent = "";
    pantalla.pasoMetaAgua.textContent = "";
    return;
  }

  if (indice === null) {
    // "Final" va en la zona de la instrucción, que es aria-live y se anuncia.
    pantalla.pasoNombre.textContent = "";
    pantalla.pasoInstruccion.textContent = TEXTO_FINAL;
    pantalla.pasoMetaAgua.textContent = "";
    return;
  }

  const paso = estado.recetaActiva.pasos[indice];
  pantalla.pasoNombre.textContent = paso.nombre;
  pantalla.pasoInstruccion.textContent = paso.instruccion;
  pantalla.pasoMetaAgua.textContent = `Hasta ${formatearGramos(paso.aguaHasta)}`;
}

/**
 * Deduce el aspecto de los controles a partir de la fase y del paso actual.
 * Es el único sitio que decide qué botones están activos.
 */
function actualizarControles() {
  const { fase } = estado;

  pantalla.botonIniciar.disabled = fase === "enMarcha" || estado.recetaActiva === null;
  pantalla.botonIniciar.setAttribute(
    "aria-label",
    fase === "pausada" ? ETIQUETA_REANUDAR : ETIQUETA_INICIAR
  );
  pantalla.botonPausar.disabled = fase !== "enMarcha";
  pantalla.botonTerminar.disabled = fase === "preparada";
  pantalla.botonTerminar.classList.toggle("boton-texto--principal", estado.indicePaso === null);
  pantalla.dosis.disabled = fase !== "preparada";
}

/**
 * Dibuja los tramos de la rueda a partir de la receta de hoy.
 * Si no hay receta válida, vacía el anillo.
 * Hay que llamarla cada vez que cambia estado.recetaActiva.
 */
function dibujarTramos() {
  if (estado.recetaActiva === null) {
    rueda.vaciar();
    return;
  }

  rueda.dibujar(calcularTramos(estado.recetaActiva, HUECO_ENTRE_TRAMOS));
}

/**
 * Muestra un café completo: título, dosis inicial y receta.
 * @param {object} cafe
 */
function mostrarCafe(cafe) {
  estado.cafe = cafe;
  estado.recetaActiva = cafe.receta;
  estado.fase = "preparada";
  estado.indicePaso = undefined;

  pantalla.cafeNombre.textContent = cafe.nombre;
  pantalla.cafeProductor.textContent = cafe.productor ?? "";
  pantalla.dosis.value = cafe.receta.dosis;
  mostrarErrorDosis(null);
  mostrarReceta(estado.recetaActiva);
  dibujarTramos();
  mostrarPaso(estado.indicePaso);
  actualizarControles();
}


/* --- Rueda: reloj, progreso y paso ------------------------------------------ */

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
 * Rellena los tramos según el tiempo transcurrido.
 * A diferencia del texto, cambia en cada fotograma para moverse sin saltos.
 * La posición va de 0 a 100 (el anillo entero).
 */
function actualizarProgreso() {
  if (estado.recetaActiva === null) {
    return;
  }

  const total = calcularTiempoTotal(estado.recetaActiva);
  const progreso = calcularProgreso(cronometro.transcurridoMs, total);

  rueda.actualizar(progreso * 100);
}

/**
 * Detecta en qué paso va la preparación y actualiza la pantalla solo
 * cuando cambia de paso (o cuando la receta acaba).
 */
function actualizarPaso() {
  if (estado.fase === "preparada" || estado.recetaActiva === null) {
    return;
  }

  const indice = encontrarPasoActual(estado.recetaActiva, cronometro.transcurridoMs);
  if (indice === estado.indicePaso) {
    return;   // sigue en el mismo paso: no hay nada que hacer
  }

  estado.indicePaso = indice;
  mostrarPaso(indice);
  actualizarControles();   // al acabar la receta, Terminar pasa a ser el botón principal
}

/**
 * Actualiza todo lo que se ve de la rueda.
 */
function actualizarRueda() {
  actualizarReloj();
  actualizarProgreso();
  actualizarPaso();
}

/**
 * Un fotograma del bucle: actualiza la rueda y, si el cronómetro sigue
 * en marcha, pide el siguiente fotograma.
 */
function bucleReloj() {
  actualizarRueda();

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
  } else {
    estado.recetaActiva = escalarReceta(estado.cafe.receta, dosis);
    mostrarReceta(estado.recetaActiva);
  }

  dibujarTramos();
  actualizarControles();
}


/* --- Interacción: preparación ---------------------------------------------- */

/**
 * Arranca la preparación con la receta de hoy, o la reanuda si estaba en pausa.
 */
function alIniciar() {
  if (estado.recetaActiva === null || estado.fase === "enMarcha") {
    return;
  }

  cronometro.iniciar();
  estado.fase = "enMarcha";
  arrancarReloj();
  actualizarControles();
  pantalla.botonPausar.focus();   // el botón pulsado se desactiva: el foco pasa al otro
}

/**
 * Pausa la preparación y deja la rueda mostrando el tiempo exacto.
 */
function alPausar() {
  if (estado.fase !== "enMarcha") {
    return;
  }

  cronometro.pausar();
  estado.fase = "pausada";
  actualizarRueda();
  actualizarControles();
  pantalla.botonIniciar.focus();
}

/**
 * Da por concluida la preparación y deja la pantalla lista para otra.
 * El día 6, en lugar de quedarse aquí, navegará a la pantalla de inicio.
 */
function terminar() {
  if (estado.idAnimacion !== null) {
    cancelAnimationFrame(estado.idAnimacion);
    estado.idAnimacion = null;
  }

  cronometro.reiniciar();
  estado.fase = "preparada";
  estado.indicePaso = undefined;

  mostrarPaso(estado.indicePaso);
  actualizarRueda();        // reloj a 00:00 y anillo vacío
  actualizarControles();
  pantalla.botonIniciar.focus();   // el botón Terminar se ha desactivado
}

/**
 * Responde al botón Terminar. Si la receta ya acabó, termina directamente;
 * si no, pide confirmación (el reloj sigue contando mientras tanto).
 */
function alTerminar() {
  if (estado.fase === "preparada") {
    return;
  }

  if (estado.indicePaso === null) {
    terminar();
    return;
  }

  pantalla.dialogoTerminar.returnValue = "";   // si no, conservaría la elección anterior
  pantalla.dialogoTerminar.showModal();
}

/**
 * Se ejecuta al cerrarse el diálogo (por un botón o con Esc).
 * Solo termina si se eligió "Terminar".
 */
function alCerrarDialogo() {
  if (pantalla.dialogoTerminar.returnValue === "terminar") {
    terminar();
  }
}


/* --- Arranque --------------------------------------------------------------- */

function iniciar() {
  pantalla.dosis.min = DOSIS_MINIMA;   // los límites salen de validaciones.js
  pantalla.dosis.max = DOSIS_MAXIMA;

  mostrarCafe(cafesEjemplo[0]);
  actualizarRueda();

  pantalla.dosis.addEventListener("input", alCambiarDosis);
  pantalla.botonIniciar.addEventListener("click", alIniciar);
  pantalla.botonPausar.addEventListener("click", alPausar);
  pantalla.botonTerminar.addEventListener("click", alTerminar);
  pantalla.dialogoTerminar.addEventListener("close", alCerrarDialogo);
}

iniciar();