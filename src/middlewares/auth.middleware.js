const jwt = require('jsonwebtoken');
const protegerRuta = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token requerido' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // id y rol del usuario
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token inválido' });
  }
};

function soloAdmin(req, res, next) {
  if (!req.user || req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Acceso solo para administradores' });
  }
  next();
}

// Middleware para proteger rutas de clientes
// const protegerCliente = (req, res, next) => {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) return res.status(401).json({ error: 'Token requerido' });

//     const token = authHeader.split(' ')[1];
//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);

//         // Convertir a entero y validar
//         const clienteId = parseInt(decoded.id, 10);
//         if (!clienteId || isNaN(clienteId)) {
//             return res.status(401).json({ error: 'Token inválido' });
//         }

//         req.clienteId = clienteId;
//         next();
//     } catch (err) {
//         return res.status(401).json({ error: 'Token inválido' });
//     }
// };

const protegerCliente = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No autorizado, token faltante" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.tipo !== "cliente") {
      return res.status(403).json({ error: "Acceso denegado" });
    }

    req.cliente = decoded; // Guardamos datos en la request
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
};

module.exports = { protegerRuta, soloAdmin, protegerCliente };