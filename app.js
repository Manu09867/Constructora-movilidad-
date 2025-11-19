require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const proyectosRoutes = require('./routes/proyectos');
const vehiculosRoutes = require('./routes/vehiculos');
const reportesRoutes = require('./routes/reportes');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

async function start() {
    try {
        if (!process.env.MONGO_URI) throw new Error('MONGO_URI no definido en .env');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Conectado a MongoDB');

        // Rutas
        app.use('/api/auth', authRoutes);
        app.use('/api/proyectos', proyectosRoutes);
        app.use('/api/vehiculos', vehiculosRoutes);
        app.use('/api/reportes', reportesRoutes);

        app.get('/', (req, res) => res.send('API constructora funcionando'));

        app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
    } catch (err) {
        console.error('Error arrancando la app:', err);
        process.exit(1);
    }
}

start();
