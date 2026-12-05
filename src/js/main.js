import { cafesEjemplo } from "./datos-ejemplo.js";
import { calcularAguaTotal, calcularRatio } from "./calculos.js";

const receta = cafesEjemplo[0].receta;

console.log(calcularAguaTotal(receta)); // 300
console.log(calcularRatio(receta));     // 16.666666666666668