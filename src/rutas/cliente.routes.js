const express = require('express');
const router = express.Router();
const clienteController = require('../controladores/cliente.controller');
const { protegerRuta, soloAdmin, protegerCliente} = require('../middlewares/auth.middleware');
const Cliente = require('../modelos');

// ⚡ Primero rutas específicas
router.get('/perfil', protegerRuta, clienteController.obtenerPerfil);

// Rutas públicas (solo lectura)
router.get('/', clienteController.obtenerClientes);
router.get('/:id', clienteController.obtenerClientePorId);
router.post('/', clienteController.crearCliente);
router.put('/:id', clienteController.actualizarCliente);

// Rutas sensibles (requieren token)
router.delete('/:id', protegerRuta, clienteController.eliminarCliente);

// Nuevo endpoint para verificar KYC
router.patch('/:id/verify', protegerRuta, soloAdmin, clienteController.verificarKYC);

module.exports = router;