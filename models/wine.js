 //javascript
/**
* Contrato de datos para Wine Features
* Tipado estricto: todos los valores deben ser float
* quality NO es parte del input
*/
const WINE_FEATURES_SCHEMA = {
fixed_acidity: { type: 'float', required: true, min: 0, max: 15 },
volatile_acidity: { type: 'float', required: true, min: 0, max: 2 },
citric_acid: { type: 'float', required: true, min: 0, max: 2 },
residual_sugar: { type: 'float', required: true, min: 0, max: 20 },
chlorides: { type: 'float', required: true, min: 0, max: 1 },
free_sulfur_dioxide: { type: 'float', required: true, min: 0, max: 100 },
total_sulfur_dioxide: { type: 'float', required: true, min: 0, max: 300 },
density: { type: 'float', required: true, min: 0.9, max: 1.1 },
pH: { type: 'float', required: true, min: 0, max: 14 },
sulphates: { type: 'float', required: true, min: 0, max: 2 },
alcohol: { type: 'float', required: true, min: 8, max: 15 }
};
class Wine {
constructor(features) {
this.validateAndAssign(features);
this.timestamp = new Date();
}
validateAndAssign(features) {
for (const [key, spec] of Object.entries(WINE_FEATURES_SCHEMA)) {
if (spec.required && !(key in features)) {
throw new Error(`Campo requerido faltante: ${key}`);
}
let value = parseFloat(features[key]);
if (isNaN(value)) {
throw new Error(`Valor inválido para ${key}: debe ser numérico`);
}
if (spec.min !== undefined && value < spec.min) {
throw new Error(`${key} está por debajo del mínimo permitido (${spec.min})`);
}
if (spec.max !== undefined && value > spec.max) {
throw new Error(`${key} está por encima del máximo permitido (${spec.max})`);
}
this[key] = value;
}
}
toArray() {
// Orden exacto de atributos para compatibilidad con WEKA
return [
this.fixed_acidity,
this.volatile_acidity,
this.citric_acid,
this.residual_sugar,
this.chlorides,
this.free_sulfur_dioxide,
this.total_sulfur_dioxide,
this.density,
this.pH,
this.sulphates,
this.alcohol
];
}
toJSON() {
return {
...Object.fromEntries(
Object.entries(WINE_FEATURES_SCHEMA).map(([key]) => [key, this[key]])
),
timestamp: this.timestamp
};
}
}
module.exports = { Wine, WINE_FEATURES_SCHEMA };