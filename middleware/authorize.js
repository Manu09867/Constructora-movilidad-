// authorize([ 'admin', 'analista' ])
const authorize = (roles = []) => {
    // aceptar string o array
    if (typeof roles === 'string') roles = [roles];
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ message: 'No autenticado' });
        if (roles.length && !roles.includes(req.user.rol)) {
            return res.status(403).json({ message: 'No tienes permiso para esta ruta' });
        }
        next();
    };
};

module.exports = authorize;
