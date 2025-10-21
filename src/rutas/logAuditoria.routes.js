const express = require('express');
const router = express.Router();
const logAuditoriaController = require('../controladores/logAuditoria.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', logAuditoriaController.obtenerLogs);
router.get('/:id', logAuditoriaController.obtenerLogPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, logAuditoriaController.crearLog);
router.put('/:id', protegerRuta, logAuditoriaController.actualizarLog);
router.delete('/:id', protegerRuta, logAuditoriaController.eliminarLog);

module.exports = router;