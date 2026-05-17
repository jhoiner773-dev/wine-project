 //javascript
/**
* Capa interpretativa desacoplada
* Genera texto técnico breve basado en predicción y features
* Reglas:
* - No modificar el valor de prediction
* - No inventar información
* - Basarse en: alcohol, acidez volátil, pH
*/
class AIService {
generateInterpretation({ prediction, features }) {
const { alcohol, volatile_acidity, pH, citric_acid, sulphates } = features;
// Clasificación de calidad
const qualityLabel = prediction >= 7 ? 'alta' : prediction >= 5 ? 'media' : 'baja';
// Análisis de alcohol
let alcoholNote = '';
if (alcohol >= 12) {
alcoholNote = 'El contenido alcohólico elevado contribuye positivamente a la estructura y percepción de calidad.';
} else if (alcohol >= 10) {
alcoholNote = 'El nivel alcohólico se encuentra en rango adecuado para el estilo del vino.';
} else {
alcoholNote = 'Un contenido alcohólico moderado puede limitar ligeramente la percepción de cuerpo.';
}
// Análisis de acidez volátil
let acidityNote = '';
if (volatile_acidity > 0.8) {
acidityNote = 'La acidez volátil relativamente alta podría afectar negativamente la estabilidad aromática.';
} else if (volatile_acidity > 0.5) {
acidityNote = 'La acidez volátil se mantiene en niveles aceptables sin impacto significativo.';
} else {
acidityNote = 'La baja acidez volátil favorece la frescura y limpieza del perfil sensorial.';
}
// Análisis de pH
let phNote = '';
if (pH > 3.6) {
phNote = 'Un pH ligeramente elevado sugiere menor estabilidad microbiológica.';
} else if (pH >= 3.2) {
phNote = 'El pH se encuentra en rango óptimo para equilibrio organoléptico.';
} else {
phNote = 'Un pH bajo indica alta acidez titulable, característica de vinos frescos.';
}
// Construcción de respuesta técnica
const interpretation = `Calidad predicha: ${prediction}/10 (${qualityLabel}). ${alcoholNote} ${acidityNote} ${phNote}`;
return interpretation.trim();
}
}
module.exports = new AIService();