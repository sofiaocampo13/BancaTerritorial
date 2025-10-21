const express = require('express');
const router = express.Router();
const cuentaController = require('../controladores/cuenta.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

router.get('/mis-cuentas', protegerRuta, cuentaController.obtenerCuentasCliente);

// Rutas públicas (solo lectura)
router.get('/', cuentaController.obtenerCuentas);
router.get('/:id', cuentaController.obtenerCuentaPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, cuentaController.crearCuenta);
router.put('/:id', protegerRuta, cuentaController.actualizarCuenta);
router.delete('/:id', protegerRuta, cuentaController.eliminarCuenta);

module.exports = router;