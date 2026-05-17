 //javascript
const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid'); // npm install uuid
require('dotenv').config();
class WekaService {
constructor() {
this.wekaJar = path.resolve(process.env.WEKA_JAR_PATH || './lib/weka.jar');
this.modelPath = path.resolve(process.env.WEKA_MODEL_PATH || './lib/wine_rf.model');
this.tempDir = process.env.TEMP_ARFF_DIR || './uploads';
}
/**
* Genera archivo .arff con header original y instancia de predicción
* @param {Array<number>} features - Array de 11 valores en orden exacto
* @returns {Promise<string>} Ruta del archivo generado
*/
async generateARFF(features) {
const filename = `prediction_${uuidv4()}.arff`;
const filepath = path.join(this.tempDir, filename);
// Header exacto del dataset original de entrenamiento
const header = `@RELATION wine

@ATTRIBUTE 'fixed acidity' NUMERIC
@ATTRIBUTE 'volatile acidity' NUMERIC
@ATTRIBUTE 'citric acid' NUMERIC
@ATTRIBUTE 'residual sugar' NUMERIC
@ATTRIBUTE chlorides NUMERIC
@ATTRIBUTE 'free sulfur dioxide' NUMERIC
@ATTRIBUTE 'total sulfur dioxide' NUMERIC
@ATTRIBUTE density NUMERIC
@ATTRIBUTE pH NUMERIC
@ATTRIBUTE sulphates NUMERIC
@ATTRIBUTE alcohol NUMERIC
@ATTRIBUTE quality NUMERIC
@ATTRIBUTE Id NUMERIC
@DATA
`;
// Instancia con quality como valor desconocido (?)
const dataLine = `${features.join(',')},?,0\n`;
await fs.writeFile(filepath, header + dataLine, 'utf-8');
return filepath;
}
/**
* Ejecuta modelo WEKA vía Java CLI
* @param {string} arffPath - Ruta del archivo .arff
* @returns {Promise<number>} Valor de calidad predicho
*/
async executeModel(arffPath) {
return new Promise((resolve, reject) => {
// Añadimos '-c 12' para indicar que 'quality' es la clase (columna 12 de 13)
const command = `java -cp "${this.wekaJar};." weka.classifiers.Evaluation weka.classifiers.trees.RandomForest -l "${this.modelPath}" -T "${arffPath}" -p 0 -c 12`;
const timeout = setTimeout(() => {
reject(new Error('Timeout: Ejecución de WEKA excedió el tiempo límite'));
}, 30000); // 30 segundos máximo
exec(command, { maxBuffer: 1024 * 1024 }, async (error, stdout, stderr) => {
clearTimeout(timeout);
if (error) {
console.error('Error ejecutando WEKA:', error.message);
return reject(new Error(`Fallo en predicción: ${error.message}`));
}
if (stderr) {
console.warn('Advertencia de WEKA:', stderr);
}
try {
const prediction = this.parsePrediction(stdout);
resolve(prediction);
} catch (parseError) {
reject(new Error(`Error parseando salida de WEKA: ${parseError.message}`));
}
});
});
}
/**
* Extrae valor de predicción desde stdout de WEKA
* @param {string} stdout - Salida estándar del proceso Java
* @returns {number} Calidad predicha como entero
*/
/**
 * Extrae valor de predicción desde stdout de WEKA (Formato Tabla)
 * @param {string} stdout - Salida estándar del proceso Java
 * @returns {number} Calidad predicha como entero
 */
parsePrediction(stdout) {
    console.log('--- SALIDA BRUTA DE WEKA ---');
    console.log(stdout);
    console.log('----------------------------');

    // 1. Dividimos la salida en líneas y buscamos la que contiene los datos de predicción
    // Generalmente es la última línea que empieza con un número (el índice de la instancia)
    const lines = stdout.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Buscamos la línea que representa la primera instancia (índice 1)
    const predictionLine = lines.find(line => line.match(/^\s*1\s+/));

    if (!predictionLine) {
        throw new Error('No se encontró la línea de predicción en la salida de WEKA.');
    }

    // 2. La línea suele ser: "1   1:?   6:6" 
    // Usamos una expresión regular para dividir por cualquier cantidad de espacios
    const parts = predictionLine.split(/\s+/);

    // 3. En el formato '-p 0', la predicción es la tercera columna (índice 2)
    // El formato es "valor_predicho:etiqueta" (ej: "6:6") o simplemente el número
    const predictedValueRaw = parts[2]; 
    
    let predictionStr;
    if (predictedValueRaw.includes(':')) {
        // Si viene como "6:6", tomamos el número después de los dos puntos
        predictionStr = predictedValueRaw.split(':')[1];
    } else {
        predictionStr = predictedValueRaw;
    }

    const prediction = parseInt(predictionStr, 10);

    if (isNaN(prediction)) {
        throw new Error(`No se pudo convertir la predicción a número: ${predictionStr}`);
    }

    return prediction;
}
/**
* Elimina archivo temporal .arff post-ejecución
* @param {string} filepath - Ruta del archivo a eliminar
*/
async cleanupARFF(filepath) {
try {
await fs.unlink(filepath);
console.log(`Archivo temporal eliminado: ${filepath}`);
} catch (error) {
console.warn(`No se pudo eliminar ${filepath}:`, error.message);
}
}
/**
* Flujo completo: generar ARFF → ejecutar modelo → limpiar
* @param {Array<number>} features - Features en orden exacto
* @returns {Promise<number>} Predicción de calidad
*/
async predict(features) {
let arffPath = null;
try {
arffPath = await this.generateARFF(features);
const prediction = await this.executeModel(arffPath);
return prediction;
} finally {
if (arffPath) {
await this.cleanupARFF(arffPath);
}
}
}
}
module.exports = new WekaService();