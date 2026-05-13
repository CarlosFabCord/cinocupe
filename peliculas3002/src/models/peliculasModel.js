const mysql = require('mysql2/promise'); 
 
const connection = mysql.createPool({ 
    host: 'localhost', 
    user: 'root', 
    password: 'carlos', 
    database: 'cinocupe',    
}); 


//GETS 
async function obtenerInfoFunciones() {
    const restult = await connection.query('SELECT p.sinopsis, p.review, p.anio, p.genero, p.tomatometro, p.idPel, p.nombre, p.dir_carpeta FROM funciones f JOIN peliculas p ON f.idPel = p.idPel GROUP BY idPel');
    return restult[0];
}


async function obtenerInfoFuncionesId(idPel) {
    const restult = await connection.query(`SELECT sinopsis, review, anio, genero, tomatometro, idPel, nombre, dir_carpeta FROM peliculas WHERE idPel = ?`, [idPel]);
    return restult[0];
}


async function obtenerFuncionesPorPelicula(idPel) {
    const result = await connection.query(
        `SELECT id, sala, idPel, fecha, hora, sillas, semana
         FROM funciones
         WHERE idPel = ?
         ORDER BY fecha ASC, hora ASC`,
        [idPel]
    );
    return result[0];
}




async function obtenerTablaFunciones() {
    const restult = await connection.query(`SELECT * FROM funciones`);
    return restult[0];
}

// get a partir de id
async function obtenerFuncionesPorId(id) {
    const result = await connection.query(
        `SELECT * FROM funciones WHERE id = ?`,
        [id]
    );
    return result[0][0];
}


//POST

async function crearFuncion(sala, idPel, fecha, hora, sillas, semana) {
    const result = await connection.query(
        'INSERT INTO funciones (sala, idPel, fecha, hora, sillas, semana) VALUES(?,?,?,?,?,?)',
        [sala, idPel, fecha, hora, sillas, semana]
    );
    return result; 
}
    


//PUT

async function actualizarSemana() { 
    const [rows]= await connection.query(`SELECT (count(id)) as conteo FROM funciones`) 
    
    
    const conteo = Number(rows[0].conteo);
        console.log(conteo);

        if (conteo === 18) {
            return { success: false };
        }

    
    const result2 = await connection.query( `DELETE FROM funciones WHERE semana = 'esta'` ) 
    const result1 = await connection.query( `UPDATE funciones SET semana = 'esta' WHERE semana = 'proxima'` ); 
    return { 
            success: true,
            eliminados: result1.affectedRows, 
            actualizados: result2.affectedRows 
    }; 
}

//put #############################
async function editarFuncion(id, sala, idPel, fecha, hora, sillas, semana) {
    const result = await connection.query(
        'UPDATE funciones SET sala = ?, idPel = ?, fecha = ?, hora = ?, sillas = ?, semana = ? WHERE id = ?',
        [sala, idPel, fecha, hora, sillas, semana, id]
    );
    return result;
}

//DELETE ##################################3
//delete
async function eliminarFuncion(id) {
    const result = await connection.query(
        'DELETE FROM funciones WHERE id = ?',
        [id]
    );
    return result;
}




//#PETICIONES DESDE GESTIÓN ###########################################################################


async function crearPelicula(nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta) {
    const result = await connection.query('INSERT INTO peliculas (nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta) VALUES(?,?,?,?,?,?,?)', [nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta]);
    return result;    
}



async function traerPeliculas() {
    const result = await connection.query('SELECT * FROM peliculas');
    return result[0];
}


async function editarPeliculaEsp(nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta, idPel   ) {
    const result = await connection.query('UPDATE peliculas SET nombre = ?, genero = ?, anio= ?, tomatometro = ?, sinopsis = ?, review = ?, dir_carpeta = ? WHERE idPel = ?', [nombre, genero, anio, tomatometro, sinopsis, review, dir_carpeta, idPel]);
    return result[0];    
};

async function eliminarPelicula(pelicula) {
    const result = await connection.query('DELETE FROM peliculas WHERE idPel = ?', pelicula);
    return result[0];
}


async function traerPeliculaidPel(idPel) {
    const result = await connection.query('SELECT * FROM peliculas WHERE idPel = ?', idPel);
    return result[0];
}



//##########################################################################################

module.exports = { 
    obtenerInfoFunciones, 
    actualizarSemana, 
    obtenerInfoFuncionesId, 
    obtenerTablaFunciones, 
    obtenerFuncionesPorId,
    editarFuncion,
    crearFuncion,
    eliminarFuncion,
    traerPeliculas,
    traerPeliculaidPel,
    crearPelicula,
    editarPeliculaEsp,
    eliminarPelicula,
    obtenerFuncionesPorPelicula
};



/*
 //get
async function obtenerProductos() { 
    const result = await connection.query('SELECT * FROM pelicula'); 
    return result[0]; 
} 
// get a partir de id
async function obtenerProductoPorId(id) {
    const result = await connection.query(
        'SELECT * FROM pelicula WHERE id = ?',
        [id]
    );
    return result[0][0]; // devuelve solo el primer producto
}


//post
async function crearProducto(pelicula, anio) { 
    const result = await connection.query('INSERT INTO pelicula VALUES(null,?,?)', [pelicula, anio]); 
    return result; 
} 


//put
async function editarProducto(id, nombre, precio, cantidad) {
    const result = await connection.query(
        'UPDATE producto SET nombre = ?, precio = ?, cantidad = ? WHERE id = ?',
        [nombre, precio, cantidad, id]
    );
    return result;
}
//delete
async function eliminarProducto(id) {
    const result = await connection.query(
        'DELETE FROM producto WHERE id = ?',
        [id]
    );
    return result;
}

module.exports = { 
    obtenerProductos, 
     obtenerProductoPorId,
    crearProducto,
    editarProducto,
    eliminarProducto
}; */


 
