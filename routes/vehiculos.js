const express = require('express');
const Vehiculo = require('../models/Vehiculo');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/vehiculos  (protegida para todos los usuarios autenticados)
router.get('/', protect, async (req, res) => {
    try {
        const vehiculos = await Vehiculo.find().populate('asignadoAProyecto');
        res.json(vehiculos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al obtener vehiculos' });
    }
});

module.exports = router;
