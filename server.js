require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/db');
const cors = require('cors');

const app = express();

// Conectar a Base de Datos
connectDB();

// Init Middleware
app.use(express.json({ extended: false }));
app.use(cors());

// Definir Rutas
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/reservas', require('./src/routes/reservations'));

// Ruta de prueba básica
app.get('/', (req, res) => res.send('API funcionando'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`Servidor iniciado en el puerto ${PORT}`));
