// server.js — punto de entrada de la aplicación
require('dotenv').config({ quiet: true });
const cookieParser = require('cookie-parser');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const app = express();

// ── Middlewares de seguridad ─────────────────────────────────────
// helmet agrega cabeceras HTTP que protegen contra ataques comunes
app.use(helmet());

// cors permite peticiones desde el frontend en desarrollo
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : [];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`El origen ${origin} no está permitido por CORS`), false);
  },
  credentials: true,                 // necesario para cookies httpOnly
}));

// ── Middlewares de parseo ─────────────────────────────────────────
app.use(express.json());             // leer JSON en el body
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // necesario para leer req.cookies

// ── Logger de peticiones ─────────────────────────────────────────
// morgan 'dev' muestra en consola: método, URL, status, tiempo
app.use(morgan('dev'));

// ── Archivos estáticos (fichas PDF) ──────────────────────────────
// Las fichas subidas serán accesibles en: /uploads/nombre-archivo.pdf
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Rutas de la API ───────────────────────────────────────────────
// Por ahora solo un endpoint de prueba. Iremos agregando rutas aquí.
// ── Rutas de la API ───────────────────────────────────────────────
const authRoutes = require('./routes/auth.routes');
const reactivoRoutes = require('./routes/reactivo.routes');
const pictogramaRoutes = require('./routes/pictograma.routes');

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/reactivos', reactivoRoutes);
app.use('/api/pictogramas', pictogramaRoutes);

// ── Manejo de rutas no encontradas ───────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// ── Manejo de errores global ─────────────────────────────────────
// Este middleware captura cualquier error no manejado en los controllers
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'  // en producción, no revelar detalles
      : err.message,                  // en desarrollo, mostrar el error real
  });
});

// ── Iniciar servidor ─────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en el puerto: ${PORT}`);
});