const express = require('express');
const router = express.Router();
const comunaController = require('../controladores/comuna.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', comunaController.obtenerComunas);
router.get('/:id', comunaController.obtenerComunaPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, comunaController.crearComuna);
router.put('/:id', protegerRuta, comunaController.actualizarComuna);
router.delete('/:id', protegerRuta, comunaController.eliminarComuna);

module.exports = router;