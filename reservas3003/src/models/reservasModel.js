const { getDb } = require('./db');

async function traerFuncion(id) {
  const pool = getDb();
  const [rows] = await pool.query('SELECT id, idPel, fecha, hora, sillas FROM funciones WHERE id = ?', [id]);
  return rows[0];
}

async function traerEstadoFuncion(id) {
  const funcion = await traerFuncion(id);

  if (!funcion) {
    return null;
  }

  const capacidadTotal = parseInt(funcion.sillas, 10) || 40;
  const ocupados = await traerAsientosOcupados(id, capacidadTotal);

  return {
    funcion_id: funcion.id,
    idPel: funcion.idPel,
    fecha: funcion.fecha,
    hora: funcion.hora,
    sala: funcion.sala,
    sillas_totales: capacidadTotal,
    sillas_ocupadas: ocupados.length,
    sillas_disponibles: capacidadTotal - ocupados.length,
    asientos_ocupados: ocupados
  };
}

async function traerReserva(id) {
  const pool = getDb();
  const [rows] = await pool.query('SELECT * FROM reservas WHERE id = ?', [id]);
  return rows[0];
}

async function traerAsientosOcupados(funcion_id, capacidadMaxima = 40) {
  const pool = getDb();
  const [rows] = await pool.query(
    "SELECT asientos FROM reservas WHERE funcion_id = ? AND estado = 'activa'",
    [funcion_id]
  );
  const usados = [];

  for (const row of rows) {
    if (!row.asientos) {
      continue;
    }

    const parts = String(row.asientos).split(',');
    for (const p of parts) {
      const n = parseInt(p.trim(), 10);
      if (n >= 1 && n <= capacidadMaxima && !usados.includes(n)) {
        usados.push(n);
      }
    }
  }

  usados.sort((a, b) => a - b);
  return usados;
}

async function traerPrimerosLibres(funcion_id, cantidad, capacidadMaxima = 40) {
  const usados = await traerAsientosOcupados(funcion_id, capacidadMaxima);
  const libres = [];

  for (let i = 1; i <= capacidadMaxima; i += 1) {
    if (!usados.includes(i)) {
      libres.push(i);
    }
  }

  if (libres.length < cantidad) {
    return false;
  }

  return libres.slice(0, cantidad);
}

async function crearReserva(usuario_id, funcion_id, asientos) {
  const pool = getDb();
  const txt = asientos.join(',');
  const [result] = await pool.query(
    "INSERT INTO reservas (usuario_id, funcion_id, asientos, estado) VALUES (?, ?, ?, 'activa')",
    [usuario_id, funcion_id, txt]
  );
  return result.insertId;
}

async function traerReservasUsuario(usuario_id) {
  const pool = getDb();
  const [rows] = await pool.query(
    `SELECT *
     FROM reservas
     WHERE usuario_id = ?
     ORDER BY id DESC`,
    [usuario_id]
  );
  return rows;
}

async function traerTodasLasReservas(usuario_id) {
  const pool = getDb();
  let sql = `SELECT * FROM reservas`;
  const params = [];

  if (usuario_id) {
    sql += ' WHERE usuario_id = ?';
    params.push(usuario_id);
  }

  sql += ' ORDER BY id DESC';
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function eliminarReserva(id) {
  const pool = getDb();
  await pool.query('DELETE FROM reservas WHERE id = ?', [id]);
}

async function actualizarAsientosReserva(id, asientos) {
  const pool = getDb();
  const txt = asientos.join(',');
  await pool.query('UPDATE reservas SET asientos = ? WHERE id = ?', [txt, id]);
}

module.exports = {
  traerFuncion,
  traerEstadoFuncion,
  traerReserva,
  traerAsientosOcupados,
  traerPrimerosLibres,
  crearReserva,
  traerReservasUsuario,
  traerTodasLasReservas,
  eliminarReserva,
  actualizarAsientosReserva
};
