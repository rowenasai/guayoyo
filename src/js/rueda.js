/* ==========================================================================
   Dibuja los tramos de la rueda del temporizador
   Traduce a elementos SVG los números calculados en calculos.js.
   ========================================================================== */

import { calcularRelleno } from "./calculos.js";

// Los elementos SVG pertenecen a este espacio de nombres: sin él, el navegador
// crea elementos que no reconoce como SVG y no los dibuja.
const NAMESPACE_SVG = "http://www.w3.org/2000/svg";

// Patrón de trazo: una raya y un hueco más largo que todo el anillo,
// para que la raya no se repita.
const HUECO_DEL_PATRON = 200;


/**
 * Crea un arco del anillo. Con pathLength=100, las posiciones y largos
 * se expresan directamente en unidades del anillo (0 a 100).
 */
function crearArco(clase, inicio, longitud) {
  const arco = document.createElementNS(NAMESPACE_SVG, "circle");

  arco.setAttribute("class", clase);
  arco.setAttribute("cx", "50");
  arco.setAttribute("cy", "50");
  arco.setAttribute("r", "45");
  arco.setAttribute("fill", "none");
  arco.setAttribute("stroke-width", "8");
  arco.setAttribute("pathLength", "100");
  arco.setAttribute("stroke-dasharray", `${longitud.toFixed(3)} ${HUECO_DEL_PATRON}`);
  arco.setAttribute("stroke-dashoffset", (-inicio).toFixed(3));   // negativo: adelanta el arco

  return arco;
}


export class Rueda {
  #contenedor;       // grupo <g> del SVG donde se dibujan los arcos
  #rellenos = [];    // [{ tramo, elemento }] para actualizar el progreso

  /**
   * @param {SVGElement} contenedor - Grupo <g> donde se dibujarán los tramos.
   */
  constructor(contenedor) {
    this.#contenedor = contenedor;
  }

  /** Borra todos los tramos. */
  vaciar() {
    this.#contenedor.replaceChildren();
    this.#rellenos = [];
  }

  /**
   * Dibuja un tramo por paso: un arco claro de fondo y otro encima, que se
   * rellena con el progreso. Sustituye lo que hubiera dibujado.
   * @param {{inicio: number, longitud: number}[]} tramos
   */
  dibujar(tramos) {
    this.vaciar();

    for (const tramo of tramos) {
      const fondo = crearArco("rueda__tramo", tramo.inicio, tramo.longitud);
      const relleno = crearArco("rueda__relleno", tramo.inicio, 0);

      this.#contenedor.append(fondo, relleno);
      this.#rellenos.push({ tramo, elemento: relleno });
    }
  }

  /**
   * Rellena cada tramo según el punto del anillo por el que va el progreso.
   * @param {number} posicion - Entre 0 y 100.
   */
  actualizar(posicion) {
    for (const { tramo, elemento } of this.#rellenos) {
      const relleno = calcularRelleno(tramo, posicion);
      elemento.setAttribute("stroke-dasharray", `${relleno.toFixed(3)} ${HUECO_DEL_PATRON}`);
    }
  }
}