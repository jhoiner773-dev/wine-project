 // javascript
 
const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
/**
* @route POST /api/predict
* @desc Predice calidad de vino usando modelo WEKA
* @access Public
*/
router.post('/predict',
// Middleware de validación de Content-Type
(req, res, next) => {
if (!req.is('application/json')) {
return res.status(415).json({
success: false,
error: 'Content-Type no soportado',
message: 'Use application/json'
});
}
next();
},
predictionController.predict
);
/**
* @route GET /api/health
* @desc Endpoint de verificación de salud del servicio
* @access Public
*/
router.get('/health', (req, res) => {
res.json({
status: 'ok',
service: 'wine-quality-predictor',
timestamp: new Date().toISOString()
});
});
module.exports = router;