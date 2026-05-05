const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

// Esto sirve para que Replit pueda mostrar su app en el navegador
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.send('Servidor de FronteraPay Activo');
});

app.listen(port, () => {
  console.log(`Servidor corriendo en el puerto ${port}`);
});


