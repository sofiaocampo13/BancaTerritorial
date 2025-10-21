const express = require('express');
const router = express.Router();
const canalController = require('../controladores/canal.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', canalController.obtenerCanales);
router.get('/:id', canalController.obtenerCanalPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, canalController.crearCanal);
router.put('/:id', protegerRuta, canalController.actualizarCanal);
router.delete('/:id', protegerRuta, canalController.eliminarCanal);

module.exports = router;