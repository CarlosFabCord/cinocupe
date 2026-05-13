const { Router } = require('express');
const router = Router();
const usuariosModel = require('../models/usuariosModel');


/* LOGIN USUARIOS NORMALES: debe devolver true o false al frontend si se encuentra en la base de datos.*/
/*BIEN*/

router.post("/login", async (req, res) => {
  console.log('Entro al login')
  try {
    const { email, password } = req.body;
    const result = await usuariosModel.traerParaCotejar(email);

     if (!result[0]) {
      return res.json({ success: false });
    } 
    console.log(result[0]);


    if (email === result[0].email && password === result[0].password) {
        res.json({
          success: true,
          user: {
            id: result[0].id,
            nombre: result[0].nombre,
            apellido: result[0].apellido,
            email: result[0].email,
            rol: result[0].rol
          }
        });
    } else {
        res.json({ success: false });
    }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error en el login" });
    }
});

/* LOGIN EMPLEADOS (ADMINISTRADORES): debe devolver true o false al frontend si se encuentra en la base de datos.*/
/*BIEN*/

router.post("/loginEmpleados", async (req, res) => {
  
  try {
    const { email, password } = req.body;
    const result = await usuariosModel.traerParaCotejarEmpleados(email);

     if (!result[0]) {
      return res.json({ success: false });
    }

    console.log(result[0]);

    if (email === result[0].email && password === result[0].password && result[0].rol === 'administrador') {
        res.json({
          success: true,
          user: {
            id: result[0].id,
            nombre: result[0].nombre,
            apellido: result[0].apellido,
            email: result[0].email,
            rol: result[0].rol
          }
        });
    } else {
        res.json({ success: false });
    }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error en el login" });
    }
});


/* REGISTRO DE USUARIOS NORMALES*/
/*BIEN*/

router.post('/registro', async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;
    const rol = 'usuario';     

    const result = await usuariosModel.crearUsuario(nombre, apellido, email, password, rol);

    res.json({ mensaje: "Usuario creado correctamente" });

  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.json({
        success: false,
        mensaje: "Mire a ver, ese correo ya está registrado, o eso dicen desde la base de datos 😬"
      });
    }

    res.status(500).json({ error: "¡Jmm! El servidor está jodiendo: disque error al crear el usuario" });
  }
});

//###########################zona de gestión #########################################################
//######################################################################################################


/* REGISTRO DE EMPLEADOS (ADMINISTRADORES), este es para cuando ajuste la zona de gestión*/

router.post('/registroEmpleados', async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;
    const rol = 'administrador';

    const result = await usuariosModel.crearUsuario(nombre, apellido, email, password, rol);

    res.json({ mensaje: "Empleado creado correctamente" });

  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.json({
        success: false,
        mensaje: "Mire a ver, ese correo ya está registrado. Seguramente ya es un usuario normal en cuyo caso solo actualícele el rol 😬"
      });
    }

    res.status(500).json({ error: "¡Jmm! El servidor está jodiendo: disque error al crear el usuario" });
  }
});


/* MOSTRAR TODOS LOS USUARIOS*/

router.get('/usuarios_mostrar_todo', async (req, res) => {
    var result;
    result = await usuariosModel.traerUsuarios() ;
    res.json(result);
});


//recientes



router.put('/actualizar_info_usuario_esp/:emailParam', async (req, res) => {
  try {
    console.log(req.params)
    const { emailParam } = req.params;    
    const {nombre, apellido, email, password, rol} = req.body;

    if (!['usuario', 'administrador'].includes(rol)) {
    return res.json({ success: false, mensaje: "Rol inválido" });
    }

    await usuariosModel.editarUsuarioEsp(nombre, apellido, email, password, rol, emailParam);
    res.status(200).json({ mensaje: "Usuario actualizado con éxito" });
  } catch (error) {
    console.error("Error al actualizar el usuario:", error);
    res.status(500).json({ error: "Error del servidor al actualizar al usuario" });
  }
});



router.get('/usuario_individual/:usuario_email', async (req, res) => {
    const usuario_email = req.params.usuario_email;
    console.log(usuario_email);
    var result;
    result = await usuariosModel.traerUsuarioEmail(usuario_email);
    console.log(result[0])
    res.json(result[0]);
});

router.get('/usuario_id/:id', async (req, res) => {
    const id = req.params.id;
    const result = await usuariosModel.traerUsuarioId(id);
    res.json(result[0] || null);
});

router.delete('/eliminar_usuario/:usuario_email', async (req, res) => {
  console.log(req.params.usuario_email)
  const usuario = req.params.usuario_email;
  await usuariosModel.eliminarUsuario(usuario);
  res.status(200).json({ mensaje: "Usuario eliminado con éxito" });
});




module.exports = router;



/*
router.get('/usuarios', async (req, res) => {
    var result;
    result = await usuariosModel.traerUsuarios() ;
    res.json(result);
});

router.get('/usuarios/:usuario', async (req, res) => {
    const usuario = req.params.usuario;
    var result;
    result = await usuariosModel.traerUsuario(usuario) ;
    res.json(result[0]);
});

router.get('/usuarios/:usuario/:password', async (req, res) => {
    const usuario = req.params.usuario;
    const password = req.params.password;
    var result;
    result = await usuariosModel.validarUsuario(usuario, password) ;
    res.json(result);
});

router.post('/usuarios', async (req, res) => {
    const nombre = req.body.nombre;
    const email = req.body.email;
    const usuario = req.body.usuario;
    const password = req.body.password;

    var result = await usuariosModel.crearUsuario(nombre, email, usuario, password);
    res.send("usuario creado");
}); */


