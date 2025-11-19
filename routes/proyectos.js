const express = require('express');
const Proyecto = require('../models/Proyecto');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/proyectos  (protegida, rol >= analista)
router.get('/', protect, authorize(['admin', 'analista']), async (req, res) => {
    try {
        const proyectos = await Proyecto.find().sort({ createdAt: -1 });
        res.json(proyectos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al obtener proyectos' });
    }
});

module.exports = router;
