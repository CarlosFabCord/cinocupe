const { Router } = require('express'); 
const router = Router(); 
const peliculasModel = require('../models/peliculasModel'); 
 


//ZONA DE GETS #################

//get
router.get('/api/funciones', async (req, res) => {
  try {
    const peliculasInfo = await peliculasModel.obtenerInfoFunciones();
    res.status(200).json({funciones: peliculasInfo});
  } catch (error) {
    console.error("Error al obtener información sobre peliculas:", error);
    res.status(500).json({ error: "Error del servidor al obtener la película" });
  }
});

/*    ####### pendiente ####### */
router.get('/api/peliculas/:idPel', async (req, res) => {
  try {    
    const { idPel } = req.params;
    const peliculasInfo = await peliculasModel.obtenerInfoFuncionesId(idPel);
    console.log(peliculasInfo)
    res.status(200).json(peliculasInfo[0]);
  } catch (error) {
    console.error("Error al obtener información sobre peliculas:", error);
    res.status(500).json({ error: "Error del servidor al obtener la película" });
  }
});



router.get('/api/funciones_pelicula/:idPel', async (req, res) => {
  try {
    const { idPel } = req.params;
    const funciones = await peliculasModel.obtenerFuncionesPorPelicula(idPel);
    res.status(200).json({ funciones });
  } catch (error) {
    console.error("Error al obtener funciones por pelicula:", error);
    res.status(500).json({ error: "Error del servidor al obtener funciones de la pelicula" });
  }
});





router.get('/api/gestion_funciones', async (req, res) => {
  try {
    const funcionesTabla = await peliculasModel.obtenerTablaFunciones();
    res.status(200).json(funcionesTabla);
  } catch (error) {
    console.error("Error al obtener la tabla completa de funciones:", error);
    res.status(500).json({ error: "Error del servidor al obtener las funciones" });
  }
});

// Obtener un producto por ID
router.get('/api/gestion_funciones/:id', async (req, res) => {
  try {

    const { id } = req.params;
    const funcion = await peliculasModel.obtenerFuncionesPorId(id);

    console.log(funcion);


    if (!funcion) {
      return res.status(404).json({ error: "Funcion inexistente" });
    }
    
    res.status(200).json(funcion);

  } catch (error) {
    console.error("Error al obtener película por ID:", error);
    res.status(500).json({ error: "Error del servidor al obtener pelicula" });
  }

});



//ZONA DE POSTS  #################

//post
router.post('/api/gestion_crear_funcion', async (req, res) => {
  try {
    const { sala, idPel, fecha, hora, sillas, semana} = req.body;
    const result = await peliculasModel.crearFuncion(sala, idPel, fecha, hora, sillas, semana);
    res.status(201).json({ mensaje: "Pelicula creada con éxito" });
  } catch (error) {
    console.error("Error al insertar producto:", error);
    res.status(500).json({ error: "Error del servidor al insertar producto" });
  }
});







//ZONA DE PUTS

//para el botón que actualiza las funciones de la semana. No funcionará si solo hay 18 registros
router.put('/api/actualizar_semana', async (req, res) => {

  try {
    
    const respuesta = await peliculasModel.actualizarSemana();
    console.log(respuesta)

    if (respuesta.success === false) {
      return res.status(400).json({
        success: false,
        error: "Hay 18 registros, no se pueden borrar"
      });
    }

    res.json({ success: true, data: respuesta });

  } catch (error) {
    res.status(500).json({ success: false, error });
  }

});


// guardar la edición
router.put('/api/actualizar_funciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {sala, idPel, fecha, hora, sillas, semana} = req.body;
    await peliculasModel.editarFuncion(id, sala, idPel, fecha, hora, sillas, semana);
    res.status(200).json({ mensaje: "Producto actualizado con éxito" });
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    res.status(500).json({ error: "Error del servidor al actualizar producto" });
  }
});







//DELETE

// Eliminar una función (DELETE)
router.delete('/api/eliminar_funciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await peliculasModel.eliminarFuncion(id);
    res.status(200).json({ mensaje: "Producto eliminado con éxito" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    res.status(500).json({ error: "Error del servidor al eliminar producto" });
  }
});


//PETICIONES DESDE LA ZONA DE GESTIÓN ###################################################################

router.get('/peliculas_mostrar_todo', async (req, res) => {
    var result;
    result = await peliculasModel.traerPeliculas();   
    res.json(result);
});


router.get('/pelicula_individual/:idPel', async (req, res) => {
    const idPel = req.params.idPel;    
    var result;
    result = await peliculasModel.traerPeliculaidPel(idPel);
    console.log(result[0])
    res.json(result[0]);
});


router.post('/registroNuevaPelicula', async (req, res) => {
  try {
    const { nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta} = req.body;    

    const result = await peliculasModel.crearPelicula(nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta);

    res.json({ mensaje: "Pelicula creada correctamente" });

  } catch (error) {
    console.error(error);    
    res.status(500).json({ error: "¡Jmm! El servidor está jodiendo: disque error al crear la película" });
  }
});


router.put('/actualizar_info_pelicula_esp/:idPel', async (req, res) => {
  try {
    //console.log(req.params)
    const { idPel } = req.params;    
    const {nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta} = req.body;
    
    await peliculasModel.editarPeliculaEsp(nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta, idPel);
    res.status(200).json({ mensaje: "Pelicula actualizada con éxito" });
  } catch (error) {
    console.error("Error al actualizar la pelicula:", error);
    res.status(500).json({ error: "Error del servidor al actualizar la pelicula" });
  }
});


router.delete('/eliminar_pelicula/:idPel', async (req, res) => {
  console.log(req.params.idPel)
  const pelicula = req.params.idPel;
  await peliculasModel.eliminarPelicula(pelicula);
  res.status(200).json({ mensaje: "Pelicula eliminada con éxito" });
});


//#######################################################################################################

module.exports = router; 

/*

// Obtener un producto por ID
router.get('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await productosModel.obtenerProductoPorId(id);
    if (!producto) {
      return res.status(404).json({ error: "Pelicula no encontrada" });
    }
    res.status(200).json(producto);
  } catch (error) {
    console.error("Error al obtener película por ID:", error);
    res.status(500).json({ error: "Error del servidor al obtener pelicula" });
  }
});
 
//post
router.post('/api/productos', async (req, res) => {
  try {
    const { pelicula, anio } = req.body;
    const result = await productosModel.crearProducto(pelicula, anio);
    res.status(201).json({ mensaje: "Pelicula creada con éxito" });
  } catch (error) {
    console.error("Error al insertar producto:", error);
    res.status(500).json({ error: "Error del servidor al insertar producto" });
  }
});
 
// Editar producto PUT
router.put('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, precio, cantidad } = req.body;
    await productosModel.editarProducto(id, nombre, precio, cantidad);
    res.status(200).json({ mensaje: "Producto actualizado con éxito" });
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    res.status(500).json({ error: "Error del servidor al actualizar producto" });
  }
});

// Eliminar producto (DELETE)
router.delete('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await productosModel.eliminarProducto(id);
    res.status(200).json({ mensaje: "Producto eliminado con éxito" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    res.status(500).json({ error: "Error del servidor al eliminar producto" });
  }
}); */


 