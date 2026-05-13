function body(req) {
  return req.body || {};
}

function numero(...valores) {
  for (const valor of valores) {
    if (valor === undefined || valor === null || valor === '') {
      continue;
    }

    const n = parseInt(valor, 10);
    if (!Number.isNaN(n)) {
      return n;
    }
  }

  return 0;
}

function userId(req) {
  return numero(req.headers['x-user-id'], body(req).user_id, req.query.user_id);
}

function admin(req) {
  const rol = String(req.headers['x-rol'] || body(req).rol || req.query.rol || '').toLowerCase();
  return rol === 'admin' || rol === 'administrador';
}

function limpiarAsientos(txt, max = 40) {
  if (!txt) {
    return [];
  }

  const lista = String(txt)
    .split(',')
    .map((x) => parseInt(x.trim(), 10))
    .filter((x) => x >= 1 && x <= max);

  return [...new Set(lista)].sort((a, b) => a - b);
}

function capacidad(funcion) {
  const n = parseInt(funcion?.sillas, 10);
  return Number.isNaN(n) || n < 1 ? 40 : n;
}

function idsFunciones(idsTexto) {
  return String(idsTexto || '')
    .split(',')
    .map((x) => parseInt(x.trim(), 10))
    .filter((x) => !Number.isNaN(x) && x > 0);
}

module.exports = {
  body,
  numero,
  userId,
  admin,
  limpiarAsientos,
  capacidad,
  idsFunciones
};
