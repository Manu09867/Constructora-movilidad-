require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');

const usuarios = [
    { email: 'admin@ejemplo.com', password: 'admin123', nombre: 'Admin', rol: 'admin' },
    { email: 'analista@ejemplo.com', password: 'analista123', nombre: 'Analista', rol: 'analista' },
    { email: 'visitante@ejemplo.com', password: 'visitante123', nombre: 'Visitante', rol: 'visitante' }
];

async function run() {
    try {
        if (!process.env.MONGO_URI) throw new Error('MONGO_URI no definido en .env');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Conectado a MongoDB para cargar usuarios');

        await User.deleteMany({});
        for (const u of usuarios) {
            const user = new User(u);
            await user.save();
            console.log('Usuario creado:', user.email, user.rol);
        }
        console.log('Usuarios cargados correctamente');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

run();
