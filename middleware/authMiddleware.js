const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const auth = req.headers.authorization;
        if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'No token provided' });
        const token = auth.split(' ')[1];
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        // cargar usuario desde DB sin devolver password
        const user = await User.findById(payload.id).select('-password');
        if (!user) return res.status(401).json({ message: 'Token no válido - usuario no encontrado' });
        req.user = user;
        next();
    } catch (err) {
        console.error(err);
        return res.status(401).json({ message: 'Token inválido o expirado' });
    }
};

module.exports = { protect };
