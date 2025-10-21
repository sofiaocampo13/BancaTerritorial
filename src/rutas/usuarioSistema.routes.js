const express = require('express');
const router = express.Router();
const usuarioSistemaController = require('../controladores/usuarioSistema.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', usuarioSistemaController.obtenerUsuarios);
router.get('/:id', usuarioSistemaController.obtenerUsuarioPorId);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, usuarioSistemaController.crearUsuario);
router.put('/:id', protegerRuta, usuarioSistemaController.actualizarUsuario);
router.delete('/:id', protegerRuta, usuarioSistemaController.eliminarUsuario);

module.exports = router;