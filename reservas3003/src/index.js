const express = require('express');
const axios = require('axios');
const morgan = require('morgan');
const cors = require('cors');
const reservasController = require('./controllers/reservasController');
const { initDb, getActiveDatabase, preferredDatabase } = require('./models/db');

const app = express();
const PORT = 3003;

app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    ok: true,
    mensaje: 'Microservicio de reservas operativo',
    puerto: PORT
  });
});

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    servicio: 'reservas',
    puerto: PORT,
    database: getActiveDatabase()
  });
});

app.get('/health/dependencies', async (req, res) => {
  try {
    const [usuarios, peliculas] = await Promise.all([
      revisarServicio('usuarios', 'http://localhost:3001/usuarios_mostrar_todo'),
      revisarServicio('peliculas', 'http://localhost:3002/api/gestion_funciones')
    ]);

    const estado = {
      ok: usuarios.ok && peliculas.ok,
      dependencias: [usuarios, peliculas]
    };

    const statusCode = estado.ok ? 200 : 503;
    res.status(statusCode).json(estado);
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: 'No se pudieron validar las dependencias'
    });
  }
});

app.use(reservasController);

async function iniciarServidor() {
  try {
    await initDb();

    app.listen(PORT, () => {
      console.log(`Microservicio Reservas ejecutandose en el puerto ${PORT}`);

      if (getActiveDatabase() !== preferredDatabase) {
        console.log(
          `Aviso: se esperaba la base "${preferredDatabase}", pero se esta usando "${getActiveDatabase()}".`
        );
      }
    });
  } catch (error) {
    console.error('No se pudo iniciar el microservicio de reservas:', error.message);
    process.exit(1);
  }
}

iniciarServidor();

async function revisarServicio(nombre, url) {
  try {
    const response = await axios.get(url);
    return {
      servicio: nombre,
      ok: true,
      status: response.status
    };
  } catch (error) {
    return {
      servicio: nombre,
      ok: false,
      status: error.response ? error.response.status : 503,
      error: error.message
    };
  }
}
