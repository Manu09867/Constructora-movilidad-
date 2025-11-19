require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');

const Proyecto = require('../models/Proyecto');
const Vehiculo = require('../models/Vehiculo');
const Acceso = require('../models/Acceso');
const User = require('../models/User');

async function run() {
    try {
        if (!process.env.MONGO_URI) throw new Error('MONGO_URI no definido en .env');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Conectado a MongoDB para cargar datos');

        // limpiar
        await Proyecto.deleteMany({});
        await Vehiculo.deleteMany({});
        await Acceso.deleteMany({});

        // crear algunos proyectos
        const p1 = await Proyecto.create({ nombre: 'Obra A', ubicacion: 'Ciudad X', estado: 'En progreso', fechaInicio: new Date('2025-01-10'), cliente: 'Cliente 1' });
        const p2 = await Proyecto.create({ nombre: 'Obra B', ubicacion: 'Ciudad Y', estado: 'Planificado', fechaInicio: new Date('2025-07-01'), cliente: 'Cliente 2' });

        // vehiculos
        const v1 = await Vehiculo.create({ placa: 'ABC123', tipo: 'Camión', asignadoAProyecto: p1._id, estado: 'Operativo' });
        const v2 = await Vehiculo.create({ placa: 'XYZ987', tipo: 'Volqueta', asignadoAProyecto: p1._id, estado: 'Mantenimiento' });

        // obtener usuarios (de cargarUsuarios)
        const admin = await User.findOne({ email: 'admin@ejemplo.com' });
        const analista = await User.findOne({ email: 'analista@ejemplo.com' });
        const visitante = await User.findOne({ email: 'visitante@ejemplo.com' });

        // accesos de ejemplo
        const accesos = [
            { usuario: admin ? admin._id : null, recurso: 'proyecto', recursoId: p1._id, accion: 'leer', timestamp: new Date() },
            { usuario: analista ? analista._id : null, recurso: 'proyecto', recursoId: p2._id, accion: 'leer', timestamp: new Date() },
            { usuario: visitante ? visitante._id : null, recurso: 'vehiculo', recursoId: v1._id, accion: 'leer', timestamp: new Date() },
            { usuario: admin ? admin._id : null, recurso: 'vehiculo', recursoId: v2._id, accion: 'actualizar', timestamp: new Date() }
        ];

        await Acceso.insertMany(accesos);

        console.log('Datos cargados: proyectos, vehiculos, accesos');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

run();
