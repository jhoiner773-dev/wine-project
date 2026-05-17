const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const predictionRoutes = require('./routes/predictionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// === 1. MIDDLEWARE GLOBAL ===
app.use(cors());
// Seguridad: Limitamos el tamaño del JSON para evitar ataques de denegación de servicio (DoS)
app.use(express.json({ limit: '10kb' })); 
// Servir archivos estáticos (HTML, CSS, JS del cliente) usando rutas absolutas
app.use(express.static(path.join(__dirname, 'public')));

// === 2. RUTAS API ===
app.use('/api', predictionRoutes);

// === 3. MANEJO DE RUTAS Y FRONTEND ===
// Si el usuario recarga la página en una ruta que no es API, le servimos el index.html
app.get('*', (req, res) => {
    if (!req.url.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
});

// Manejo de errores 404 (Rutas no encontradas)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not Found',
        message: `La ruta ${req.method} ${req.url} no existe en este servidor`
    });
});

// === 4. MANEJO GLOBAL DE ERRORES ===
// Esto evita que el servidor se caiga si ocurre un error inesperado
app.use((err, req, res, next) => {
    console.error('❌ Error detectado:', err);
    res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Ocurrió un error interno'
    });
});

// === 5. INICIO DEL SERVIDOR ===
app.listen(PORT, () => {
    console.log(`✅ Servidor ejecutándose correctamente`);
    console.log(`🏠 Frontend: http://localhost:${PORT}`);
    console.log(`📊 Endpoints: http://localhost:${PORT}/api/predict`);
});

// Apagado controlado (Graceful shutdown)
process.on('SIGTERM', () => {
    console.log('🛑 Cerrando procesos del servidor...');
    process.exit(0);
});