const mongoose = require('mongoose');

const VehiculoSchema = new mongoose.Schema({
    placa: { type: String, required: true, unique: true },
    tipo: { type: String, default: '' },
    asignadoAProyecto: { type: mongoose.Schema.Types.ObjectId, ref: 'Proyecto', default: null },
    estado: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Vehiculo', VehiculoSchema);
