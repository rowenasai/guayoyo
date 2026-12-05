import { cafesEjemplo } from "./datos-ejemplo.js";
import {
  calcularAguaTotal,
  calcularRatio,
  calcularVertidos,
  calcularTiempoTotal,
} from "./calculos.js";

const receta = cafesEjemplo[0].receta;

console.log(calcularAguaTotal(receta));   // 300
console.log(calcularRatio(receta));       // 16.666666666666668
console.log(calcularVertidos(receta));    // [50, 100, 150]
console.log(calcularTiempoTotal(receta)); // 150
console.log(receta.pasos[0].aguaHasta);   // 50 (los datos originales no se han tocado)