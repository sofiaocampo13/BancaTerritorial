const express = require('express');
const app = express();
require('dotenv').config();

// Middleware para parsear JSON
app.use(express.json());

// Servir archivos estáticos (frontend)
app.use(express.static(__dirname + '/public'));

// Importar rutas
const barrioRoutes = require('./rutas/barrio.routes');
const comunaRoutes = require('./rutas/comuna.routes');
const municipioRoutes = require('./rutas/municipio.routes');
const departamentoRoutes = require('./rutas/departamento.routes');
const canalRoutes = require('./rutas/canal.routes');
const clienteRoutes = require('./rutas/cliente.routes');
const cuentaRoutes = require('./rutas/cuenta.routes');
const cuentaClienteRoutes = require('./rutas/cuentaCliente.routes');
const transaccionRoutes = require('./rutas/transaccion.routes');
const usuarioSistemaRoutes = require('./rutas/usuarioSistema.routes');
const logAuditoriaRoutes = require('./rutas/logAuditoria.routes');
const authRoutes = require('./rutas/auth.routes');

// Conectar base de datos
const { sequelize } = require('./modelos');   // 🔥 ahora cargas de modelos/index.js
sequelize.authenticate()
  .then(() => console.log("Conexión exitosa a la base de datos"))
  .catch(err => console.error("Error de conexión a la base de datos", err));

// Rutas públicas (registro y login)
app.use('/api/auth', authRoutes);

// Rutas de la aplicación
app.use('/api/barrios', barrioRoutes);
app.use('/api/comunas', comunaRoutes);
app.use('/api/municipios', municipioRoutes);
app.use('/api/departamentos', departamentoRoutes);
app.use('/api/canales', canalRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/cuentas', cuentaRoutes);
app.use('/api/cuentas-clientes', cuentaClienteRoutes);
app.use('/api/transacciones', transaccionRoutes);
app.use('/api/usuarios', usuarioSistemaRoutes);
app.use('/api/logs', logAuditoriaRoutes);

// Ruta principal
app.get('/', (req, res) => {
  res.send('Bienvenido a Banca Territorial API');
});

// Puerto de la app
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));