const express = require('express');
const router = express.Router();
const barrioController = require('../controladores/barrio.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', barrioController.obtenerBarrios);    
router.get('/:id', barrioController.obtenerBarrioPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, barrioController.crearBarrio);
router.put('/:id', protegerRuta, barrioController.actualizarBarrio);
router.delete('/:id', protegerRuta, barrioController.eliminarBarrio);

module.exports = router;