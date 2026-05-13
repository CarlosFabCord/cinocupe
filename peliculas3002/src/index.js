const express = require('express'); 
const peliculasController = require('./controllers/peliculasController'); 
const morgan = require('morgan'); 
const cors = require('cors'); 
const app = express(); 

app.use(morgan('dev')); 
app.use(cors());
app.use(express.json()); 

app.use(peliculasController); 
 
app.listen(3002, () => { 
  console.log('cinocupe (server) ejecutandose en el puerto 3002'); 
}); 