const mongoose = require('mongoose');

const ProyectoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    ubicacion: { type: String, default: '' },
    estado: { type: String, default: '' },
    fechaInicio: { type: Date, default: null },
    cliente: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Proyecto', ProyectoSchema);
