USE cinocupe;

CREATE TABLE IF NOT EXISTS reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    funcion_id INT,
    fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    asientos TEXT,
    estado VARCHAR(20) DEFAULT 'activa'
);
