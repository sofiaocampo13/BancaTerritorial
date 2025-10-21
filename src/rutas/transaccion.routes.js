const express = require('express');
const router = express.Router();
const transaccionController = require('../controladores/transaccion.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

router.get('/mis-transacciones', protegerRuta, transaccionController.obtenerTransaccionesCliente);

// Rutas públicas (solo lectura)
router.get('/', transaccionController.obtenerTransacciones);
router.get('/:id', transaccionController.obtenerTransaccionPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, transaccionController.crearTransaccion);
router.put('/:id', protegerRuta, transaccionController.actualizarTransaccion);
router.delete('/:id', protegerRuta, transaccionController.eliminarTransaccion);

module.exports = router;
