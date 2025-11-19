const express = require('express');
const mongoose = require('mongoose');
const Acceso = require('../models/Acceso');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');

const router = express.Router();

/**
 * GET /api/reportes/accesos
 * Query params:
 *  desde (ISO date)
 *  hasta (ISO date)
 *  recurso (proyecto|vehiculo|coleccionX)
 *  page
 *  limit
 *
 * Devuelve agregaciones: count por usuario y por recurso y listado paginado.
 * Requiere rol admin o analista
 */
router.get('/accesos', protect, authorize(['admin', 'analista']), async (req, res) => {
    try {
        const { desde, hasta, recurso, page = 1, limit = 10 } = req.query;
        const match = {};
        if (recurso) match.recurso = recurso;
        if (desde || hasta) {
            match.timestamp = {};
            if (desde) match.timestamp.$gte = new Date(desde);
            if (hasta) match.timestamp.$lte = new Date(hasta);
        }

        const pageNum = Math.max(parseInt(page), 1);
        const lim = Math.max(parseInt(limit), 1);

        // pipeline de agregación
        const pipeline = [
            { $match: match },
            // para contar total
            { $sort: { timestamp: -1 } },
            {
                $facet: {
                    metadata: [{ $count: 'total' }],
                    data: [
                        { $skip: (pageNum - 1) * lim },
                        { $limit: lim },
                        // popular usuario con lookup
                        {
                            $lookup: {
                                from: 'users',
                                localField: 'usuario',
                                foreignField: '_id',
                                as: 'usuario'
                            }
                        },
                        { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } }
                    ]
                }
            },
            {
                $project: {
                    data: 1,
                    total: { $arrayElemAt: ['$metadata.total', 0] }
                }
            }
        ];

        const agg = await Acceso.aggregate(pipeline);

        // además: counts por usuario y por recurso (agrupaciones separadas)
        const countsPorUsuario = await Acceso.aggregate([
            { $match: match },
            { $group: { _id: '$usuario', count: { $sum: 1 } } },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'usuario' } },
            { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } },
            { $project: { usuario: { _id: '$usuario._id', email: '$usuario.email', nombre: '$usuario.nombre' }, count: 1 } },
            { $sort: { count: -1 } }
        ]);

        const countsPorRecurso = await Acceso.aggregate([
            { $match: match },
            { $group: { _id: '$recurso', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        const result = agg[0] || { data: [], total: 0 };

        // Registrar este acceso como consulta de reportes (opcional): crear un doc de Acceso
        // (Se puede descomentar si quieres registrar cada vez)
        /*
        await Acceso.create({
          usuario: req.user._id,
          recurso: 'coleccionX', // o 'reporte'
          recursoId: null,
          accion: 'leer',
          timestamp: new Date()
        });
        */

        res.json({
            page: pageNum,
            limit: lim,
            total: result.total || 0,
            data: result.data,
            countsPorUsuario,
            countsPorRecurso
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al generar reporte de accesos' });
    }
});

/**
 * POST /api/reportes/coleccion
 * Body: { coleccion: 'proyectos' | 'vehiculos' | ... , filtro: { ... } }
 * Genera consulta sobre la colección (limitar para seguridad).
 * Requiere rol admin o analista
 */
router.post('/coleccion', protect, authorize(['admin', 'analista']), async (req, res) => {
    try {
        const { coleccion, filtro = {}, limit = 100 } = req.body;
        if (!coleccion) return res.status(400).json({ message: 'coleccion requerida' });

        // whitelist de colecciones permitidas
        const allowed = ['proyectos', 'vehiculos', 'accesos', 'users'];
        if (!allowed.includes(coleccion)) return res.status(400).json({ message: 'coleccion no permitida' });

        // acceso directo a la colección con el driver nativo
        const col = mongoose.connection.db.collection(coleccion);
        const docs = await col.find(filtro).limit(Math.min(limit, 1000)).toArray();

        // registrar acceso
        // await Acceso.create({ usuario: req.user._id, recurso: 'coleccionX', recursoId: null, accion: 'leer', timestamp: new Date() });

        res.json({ count: docs.length, docs });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error en reporte coleccion' });
    }
});

module.exports = router;
