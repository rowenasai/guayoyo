/* ==========================================================================
   Mide el tiempo transcurrido de una preparación
   No toca la pantalla. Recibe la fuente de la hora para poder probarse.
   ========================================================================== */

export class Cronometro {
  #ahora;              // función que devuelve la hora actual, en milisegundos
  #acumuladoMs = 0;    // tiempo ya contado antes del último arranque
  #inicioMs = null;    // instante del último arranque; null si está parado

  /**
   * @param {() => number} ahora - Fuente de la hora. Por defecto, el reloj real.
   */
  constructor(ahora = () => Date.now()) {
    this.#ahora = ahora;
  }

  /** Indica si el cronómetro está contando. */
  get enMarcha() {
    return this.#inicioMs !== null;
  }

  /** Tiempo transcurrido, en milisegundos. Nunca es negativo. */
  get transcurridoMs() {
    if (!this.enMarcha) {
      return this.#acumuladoMs;
    }
    return this.#acumuladoMs + Math.max(0, this.#ahora() - this.#inicioMs);
  }

  /** Tiempo transcurrido, en segundos enteros (redondeado hacia abajo). */
  get transcurridoSegundos() {
    return Math.floor(this.transcurridoMs / 1000);
  }

  /**
   * Empieza a contar. Si estaba pausado, continúa desde donde se quedó.
   * Si ya está en marcha, no hace nada.
   */
  iniciar() {
    if (this.enMarcha) {
      return;
    }
    this.#inicioMs = this.#ahora();
  }

  /**
   * Detiene el conteo y conserva el tiempo medido.
   * Si no está en marcha, no hace nada.
   */
  pausar() {
    if (!this.enMarcha) {
      return;
    }
    this.#acumuladoMs = this.transcurridoMs;
    this.#inicioMs = null;
  }

    /** Detiene el cronómetro y lo vuelve a poner a cero. */
  reiniciar() {
    this.#acumuladoMs = 0;
    this.#inicioMs = null;
  }
}