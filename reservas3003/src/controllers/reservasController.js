const express = require('express');
const axios = require('axios');
const reservasModel = require('../models/reservasModel');
const { body, numero, userId, admin, limpiarAsientos, capacidad, idsFunciones } = require('../helpers/reservasUtils');
const { traerUsuario, traerFuncion, estadoFuncion, disponibilidad, armarReserva } = require('../helpers/reservasServicios');

const router = express.Router();

router.get('/estado_funciones', async (req, res) => {
  try {
    const ids = idsFunciones(req.query.ids);
    if (!ids.length) {
      return res.status(400).json({ ok: false, error: 'Debes enviar ids de funciones' });
    }

    const funciones = await Promise.all(ids.map((id) => estadoFuncion(id)));
    res.json({ ok: true, funciones: funciones.filter(Boolean) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al traer estado de funciones' });
  }
});

router.post('/reservar', async (req, res) => {
  try {
    const uid = userId(req);
    const funcionId = numero(body(req).funcion_id, req.query.funcion_id);
    const cantidad = numero(body(req).cantidad_asientos, req.query.cantidad_asientos);

    if (!uid) {
      return res.status(401).json({ ok: false, error: 'Debes enviar user_id o x-user-id' });
    }

    if (!funcionId || !cantidad) {
      return res.status(400).json({ ok: false, error: 'Faltan datos' });
    }

    const usuario = await traerUsuario(uid);
    if (!usuario) {
      return res.status(404).json({ ok: false, error: 'El usuario no existe' });
    }

    const funcion = await traerFuncion(funcionId);
    if (!funcion) {
      return res.status(404).json({ ok: false, error: 'La funcion no existe' });
    }

    const max = capacidad(funcion);
    if (cantidad < 1 || cantidad > max) {
      return res.status(400).json({ ok: false, error: `Cantidad invalida. Maximo permitido: ${max}` });
    }

    const libre = await disponibilidad(funcionId, cantidad, max);
    if (!libre.ok) {
      return res.status(400).json({ ok: false, error: libre.error });
    }

    const reservaId = await reservasModel.crearReserva(uid, funcionId, libre.asientos);
    res.json({
      ok: true,
      mensaje: 'Reserva creada',
      reserva_id: reservaId,
      asientos: libre.asientos,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al reservar' });
  }
});

router.get('/mis_reservas', async (req, res) => {
  try {
    const uid = userId(req);
    if (!uid) {
      return res.status(401).json({ ok: false, error: 'Debes enviar user_id o x-user-id' });
    }

    const rows = await reservasModel.traerReservasUsuario(uid);
    const reservas = await Promise.all(rows.map((x) => armarReserva(x)));
    res.json({ ok: true, reservas: reservas.filter(Boolean) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al traer reservas' });
  }
});

router.delete('/eliminar_reserva/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const id = numero(req.params.id, body(req).id, req.query.id);

    if (!uid && !admin(req)) {
      return res.status(401).json({ ok: false, error: 'Debes enviar user_id o x-user-id' });
    }

    if (!id) {
      return res.status(400).json({ ok: false, error: 'Debes enviar el id de la reserva' });
    }

    const reserva = await reservasModel.traerReserva(id);
    if (!reserva) {
      return res.status(404).json({ ok: false, error: 'La reserva no existe' });
    }

    if (!admin(req) && reserva.usuario_id !== uid) {
      return res.status(403).json({ ok: false, error: 'No puedes eliminar esta reserva' });
    }

    await reservasModel.eliminarReserva(id);
    res.json({ ok: true, mensaje: 'Reserva eliminada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al eliminar reserva' });
  }
});

router.put('/agregar_asientos/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const id = numero(req.params.id, body(req).id, req.query.id);
    const extra = numero(body(req).cantidad_extra, req.query.cantidad_extra);

    if (!uid && !admin(req)) {
      return res.status(401).json({ ok: false, error: 'Debes enviar user_id o x-user-id' });
    }

    if (!id) {
      return res.status(400).json({ ok: false, error: 'Debes enviar el id de la reserva' });
    }

    if (!extra) {
      return res.status(400).json({ ok: false, error: 'Debes enviar cantidad_extra' });
    }

    const reserva = await reservasModel.traerReserva(id);
    if (!reserva) {
      return res.status(404).json({ ok: false, error: 'La reserva no existe' });
    }

    if (!admin(req) && reserva.usuario_id !== uid) {
      return res.status(403).json({ ok: false, error: 'No puedes modificar esta reserva' });
    }

    if (reserva.estado !== 'activa') {
      return res.status(400).json({ ok: false, error: 'La reserva no esta activa' });
    }

    const funcion = await traerFuncion(reserva.funcion_id);
    if (!funcion) {
      return res.status(404).json({ ok: false, error: 'La funcion asociada ya no existe' });
    }

    const max = capacidad(funcion);
    if (extra < 1 || extra > max) {
      return res.status(400).json({ ok: false, error: `Cantidad invalida. Maximo permitido: ${max}` });
    }

    const actuales = limpiarAsientos(reserva.asientos, max);
    if (actuales.length + extra > max) {
      return res.status(400).json({ ok: false, error: `La reserva superaria ${max} asientos` });
    }

    const libre = await disponibilidad(reserva.funcion_id, extra, max);
    if (!libre.ok) {
      return res.status(400).json({ ok: false, error: libre.error });
    }

    const finales = [...new Set([...actuales, ...libre.asientos])].sort((a, b) => a - b);
    await reservasModel.actualizarAsientosReserva(id, finales);

    res.json({
      ok: true,
      mensaje: 'Asientos agregados',
      asientos_nuevos: libre.asientos,
      asientos_totales: finales
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al agregar asientos' });
  }
});

router.put('/actualizar_funcion_externa/:id', async (req, res) => {
  try {
    if (!admin(req)) {
      return res.status(403).json({ ok: false, error: 'Solo admin' });
    }

    const id = numero(req.params.id);
    if (!id) {
      return res.status(400).json({ ok: false, error: 'Debes enviar el id de la funcion' });
    }

    const actual = await traerFuncion(id);
    if (!actual) {
      return res.status(404).json({ ok: false, error: 'La funcion no existe en peliculas 3002' });
    }

    const datos = body(req);
    const payload = {
      sala: datos.sala || actual.sala,
      idPel: numero(datos.idPel) || actual.idPel,
      fecha: datos.fecha || actual.fecha,
      hora: datos.hora || actual.hora,
      sillas: numero(datos.sillas) || actual.sillas,
      semana: datos.semana || actual.semana
    };

    await axios.put(`http://192.168.100.2:3002/api/actualizar_funciones/${id}`, payload);
    const funcion = await traerFuncion(id);

    res.json({
      ok: true,
      mensaje: 'Funcion actualizada en peliculas 3002 con axios.put',
      funcion
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al actualizar la funcion externa' });
  }
});

router.get('/admin_reservas', async (req, res) => {
  try {
    if (!admin(req)) {
      return res.status(403).json({ ok: false, error: 'Solo admin' });
    }

    const uid = numero(req.query.usuario_id, body(req).user_id);
    const rows = await reservasModel.traerTodasLasReservas(uid || null);
    const reservas = await Promise.all(rows.map((x) => armarReserva(x)));
    res.json({ ok: true, reservas: reservas.filter(Boolean) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al traer reservas' });
  }
});

router.delete('/admin_reservas/:id', async (req, res) => {
  try {
    const id = numero(req.params.id, body(req).id, req.query.id);

    if (!admin(req)) {
      return res.status(403).json({ ok: false, error: 'Solo admin' });
    }

    if (!id) {
      return res.status(400).json({ ok: false, error: 'Debes enviar el id de la reserva' });
    }

    const reserva = await reservasModel.traerReserva(id);
    if (!reserva) {
      return res.status(404).json({ ok: false, error: 'La reserva no existe' });
    }

    await reservasModel.eliminarReserva(id);
    res.json({ ok: true, mensaje: 'Reserva eliminada por admin' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al eliminar reserva' });
  }
});

module.exports = router;
