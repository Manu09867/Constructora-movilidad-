const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function signToken(user) {
    return jwt.sign({ id: user._id, rol: user.rol }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
}

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password, nombre, rol } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'email y password requeridos' });

        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ message: 'Usuario ya existe' });

        const user = new User({ email, password, nombre, rol });
        await user.save();
        const token = signToken(user);
        res.status(201).json({ token, user: { id: user._id, email: user.email, nombre: user.nombre, rol: user.rol } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al registrar usuario' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'email y password requeridos' });

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Credenciales inválidas' });
        const match = await user.comparePassword(password);
        if (!match) return res.status(401).json({ message: 'Credenciales inválidas' });

        const token = signToken(user);
        res.json({ token, user: { id: user._id, email: user.email, nombre: user.nombre, rol: user.rol } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error en login' });
    }
});

module.exports = router;
