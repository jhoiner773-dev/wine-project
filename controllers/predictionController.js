 // javascript
const db = require('../config/db');
const { Wine } = require('../models/wine');
const wekaService = require('../services/wekaService');
const aiService = require('../services/aiService');
class PredictionController {
/**
* Maneja solicitud POST /predict
* Flujo: validar → persistir → predecir → interpretar → responder
*/
async predict(req, res) {
try {
// 1. Validación y tipado estricto
const wine = new Wine(req.body);
// 2. Persistencia en MySQL (registro de solicitud)
const [result] = await db.query(
`INSERT INTO predictions
(fixed_acidity, volatile_acidity, citric_acid, residual_sugar,
chlorides, free_sulfur_dioxide, total_sulfur_dioxide,
density, pH, sulphates, alcohol, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
[
...wine.toArray(),
new Date()
]
);
const predictionId = result.insertId;
// 3. Ejecución del modelo WEKA
const quality = await wekaService.predict(wine.toArray());
// 4. Actualizar registro con resultado
await db.query(
'UPDATE predictions SET quality = ?, processed_at = NOW() WHERE id = ?',
[quality, predictionId]
);
// 5. Generar interpretación IA
const interpretation = aiService.generateInterpretation({
prediction: quality,
features: wine.toJSON()
});
// 6. Respuesta estructurada al frontend
res.json({
success: true,
data: {
predictionId,
quality,
interpretation,
features: wine.toJSON()
}
});
} catch (error) {
console.error('Error en predict:', error);
// Manejo de errores por tipo
if (error.message.includes('Campo requerido') ||
error.message.includes('Valor inválido') ||
error.message.includes('por debajo') ||
error.message.includes('por encima')) {
return res.status(400).json({
success: false,
error: 'Validación de datos',
message: error.message
});
}
if (error.message.includes('WEKA') || error.message.includes('predicción')) {
return res.status(503).json({
success: false,
error: 'Servicio de ML no disponible',
message: error.message
});
}
res.status(500).json({
success: false,
error: 'Error interno del servidor',
message: process.env.NODE_ENV === 'development' ? error.message : 'Intente más tarde'
});
}
}
}
module.exports = new PredictionController();