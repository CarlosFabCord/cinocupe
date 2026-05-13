const axios = require('axios');
const reservasModel = require('../models/reservasModel');
const { capacidad, limpiarAsientos } = require('./reservasUtils');

async function traerUsuario(userId) {
  try {
    const response = await axios.get(`http://localhost:3001/usuario_id/${userId}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;
    }

    throw error;
  }
}

async function traerFuncion(funcionId) {
  try {
    const response = await axios.get(`http://localhost:3002/api/gestion_funciones/${funcionId}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;
    }

    throw error;
  }
}

async function traerPelicula(idPel) {
  try {
    const response = await axios.get(`http://localhost:3002/pelicula_individual/${idPel}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;
    }

    throw error;
  }
}

async function estadoFuncion(funcionId) {
  const funcion = await traerFuncion(funcionId);
  if (!funcion) {
    return null;
  }

  const max = capacidad(funcion);
  const ocupados = await reservasModel.traerAsientosOcupados(funcionId, max);

  return {
    funcion_id: funcion.id,
    idPel: funcion.idPel,
    fecha: funcion.fecha,
    hora: funcion.hora,
    sala: funcion.sala,
    sillas_totales: max,
    sillas_ocupadas: ocupados.length,
    sillas_disponibles: max - ocupados.length,
    asientos_ocupados: ocupados
  };
}

async function disponibilidad(funcionId, cantidad, max) {
  const asientos = await reservasModel.traerPrimerosLibres(funcionId, cantidad, max);

  if (!asientos) {
    return { ok: false, error: 'No hay suficientes asientos disponibles' };
  }

  return { ok: true, asientos };
}

async function armarReserva(reserva) {
  const usuario = await traerUsuario(reserva.usuario_id);
  const funcion = await traerFuncion(reserva.funcion_id);

  if (!funcion) {
    return null;
  }

  const peli = await traerPelicula(funcion.idPel);
  const max = capacidad(funcion);
  const estado = await estadoFuncion(reserva.funcion_id);
  const asientosLista = limpiarAsientos(reserva.asientos, max);

  return {
    ...reserva,
    nombre: usuario ? usuario.nombre : null,
    apellido: usuario ? usuario.apellido : null,
    email: usuario ? usuario.email : null,
    rol: usuario ? usuario.rol : null,
    pelicula: peli ? peli.nombre : `Pelicula ${funcion.idPel}`,
    fecha: funcion.fecha,
    hora: funcion.hora,
    sala: funcion.sala,
    sillas: funcion.sillas,
    asientos_lista: asientosLista,
    cantidad_asientos: asientosLista.length,
    sillas_disponibles: estado ? estado.sillas_disponibles : Math.max(max - asientosLista.length, 0)
  };
}

module.exports = {
  traerUsuario,
  traerFuncion,
  traerPelicula,
  estadoFuncion,
  disponibilidad,
  armarReserva
};
