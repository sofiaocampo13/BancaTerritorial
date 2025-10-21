const express = require('express');
const router = express.Router();
const cuentaClienteController = require('../controladores/cuentaCliente.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');


// Rutas públicas (solo lectura)
router.get('/', cuentaClienteController.obtenerCuentaClientes);
router.get('/:id', cuentaClienteController.obtenerCuentaClientePorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, cuentaClienteController.crearCuentaCliente);
router.put('/:id', protegerRuta, cuentaClienteController.actualizarCuentaCliente);
router.delete('/:id', protegerRuta, cuentaClienteController.eliminarCuentaCliente);

module.exports = router;