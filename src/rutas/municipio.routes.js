const express = require('express');
const router = express.Router();
const municipioController = require('../controladores/municipio.controller');
const { protegerRuta } = require('../middlewares/auth.middleware');

// Rutas públicas (solo lectura)
router.get('/', municipioController.obtenerMunicipios);
router.get('/:id', municipioController.obtenerMunicipio);

// Rutas sensibles (requieren token)
router.post('/', protegerRuta, municipioController.crearMunicipio);
router.put('/:id', protegerRuta, municipioController.actualizarMunicipio);
router.delete('/:id', protegerRuta, municipioController.eliminarMunicipio);

module.exports = router;
