const mysql = require('mysql2/promise');

const connectionConfig = {
  host: 'localhost',
  user: 'root',
  password: 'carlos'
};

const preferredDatabase = 'cinocupe';

let activeDatabase = preferredDatabase;
let pool = null;

async function crearPool(database) {
  const nuevoPool = mysql.createPool({
    ...connectionConfig,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  await nuevoPool.query('SELECT 1');
  return nuevoPool;
}

async function asegurarTablaReservas() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reservas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      usuario_id INT,
      funcion_id INT,
      fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      asientos TEXT,
      estado VARCHAR(20) DEFAULT 'activa'
    )
  `);
}

async function initDb() {
  if (pool) {
    return pool;
  }

  try {
    pool = await crearPool(preferredDatabase);
    activeDatabase = preferredDatabase;
  } catch (error) {
    if (error.code !== 'ER_BAD_DB_ERROR') {
      throw error;
    }

    pool = await crearPool(fallbackDatabase);
    activeDatabase = fallbackDatabase;
    console.log(
      `Base de datos "${preferredDatabase}" no encontrada. Se usara "${fallbackDatabase}" para no bloquear el microservicio.`
    );
  }

  await asegurarTablaReservas();
  return pool;
}

function getDb() {
  if (!pool) {
    throw new Error('La base de datos no esta inicializada. Ejecuta initDb() antes de usar el pool.');
  }

  return pool;
}

function getActiveDatabase() {
  return activeDatabase;
}

module.exports = {
  initDb,
  getDb,
  getActiveDatabase,
  preferredDatabase
};
