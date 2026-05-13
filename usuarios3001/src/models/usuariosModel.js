const mysql = require('mysql2/promise');

const connection = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'carlos',
    database: 'cinocupe',
   
});

async function crearUsuario(nombre, apellido, email, password, rol) {
    const result = await connection.query('INSERT INTO usuarios (nombre, apellido, email, password, rol) VALUES(?,?,?,?,?)', [nombre, apellido, email, password, rol]);
    return result;
    }
  
async function traerUsuarios() {
    const result = await connection.query('SELECT * FROM usuarios');
    return result[0];
}


async function traerParaCotejar(email) {
    const result = await connection.query(
        'SELECT id, nombre, apellido, email, password, rol FROM usuarios WHERE email = ?',
        email
    );
    return result[0];
}


async function traerParaCotejarEmpleados(email) {
    const result = await connection.query(
        'SELECT id, nombre, apellido, email, password, rol FROM usuarios WHERE email = ?',
        email
    );
    return result[0];
}



async function editarUsuarioEsp(nombre, apellido, email, password, rol, emailParam) {
    const result = await connection.query('UPDATE usuarios SET nombre = ?, apellido = ?, email = ?, password = ?, rol = ? WHERE email = ?', [nombre, apellido, email, password, rol, emailParam]);
    return result[0];    
};

async function eliminarUsuario(usuario) {
    const result = await connection.query('DELETE FROM usuarios WHERE email = ?', usuario);
    return result[0];
}


async function traerUsuarioEmail(usuario_email) {
    const result = await connection.query('SELECT * FROM usuarios WHERE email = ?', usuario_email);
    return result[0];
}

async function traerUsuarioId(id) {
    const result = await connection.query('SELECT * FROM usuarios WHERE id = ?', [id]);
    return result[0];
}

/*
async function traerUsuarios() {
    const result = await connection.query('SELECT * FROM usuarios');
    return result[0];
}

async function traerUsuario(usuario) {
    const result = await connection.query('SELECT * FROM usuarios WHERE usuario = ?', usuario);
    return result[0];
}

async function validarUsuario(usuario, password) {
    const result = await connection.query('SELECT * FROM usuarios WHERE usuario = ? AND password = ?', [usuario, password]);
    return result[0];
}

async function crearUsuario(nombre, email, usuario, password) {
    const result = await connection.query('INSERT INTO usuarios VALUES(?,?,?,?)', [nombre, email, usuario, password]);
    return result;
}

*/

module.exports = {
    traerParaCotejar, 
    crearUsuario, 
    traerUsuarios, 
    traerParaCotejarEmpleados, 
    editarUsuarioEsp, 
    traerUsuarioEmail, 
    eliminarUsuario,
    traerUsuarioId
};
