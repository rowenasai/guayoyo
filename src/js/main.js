import { cafesEjemplo } from "./datos-ejemplo.js";
import {
  calcularAguaTotal,
  calcularVertidos,
  escalarReceta,
} from "./calculos.js";

const receta = cafesEjemplo[0].receta;

const doble = escalarReceta(receta, 36);
console.log(doble.dosis);                  // 36
console.log(calcularAguaTotal(doble));     // 600
console.log(calcularVertidos(doble));      // [100, 200, 300]
console.log(doble.pasos.map((p) => p.tiempoHasta)); // [60, 140, 300]

const veinte = escalarReceta(receta, 20);
console.log(veinte.pasos.map((p) => p.aguaHasta));  // [56, 167, 333]
console.log(veinte.pasos.map((p) => p.tiempoHasta)); // [33, 78, 167]

const diminuta = escalarReceta(receta, 0.1);
console.log(diminuta.pasos.map((p) => p.tiempoHasta)); // [1, 2, 3]

console.log(receta.dosis);                 // 18 (la original no se ha tocado)