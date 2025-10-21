const express = require('express');
const router = express.Router();
const departamentoController = require('../controladores/departamento.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', departamentoController.obtenerDepartamentos);
router.get('/:id', departamentoController.obtenerDepartamento);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, departamentoController.crearDepartamento);
router.put('/:id', protegerRuta, departamentoController.actualizarDepartamento);
router.delete('/:id', protegerRuta, departamentoController.eliminarDepartamento);

module.exports = router;