const configurarRotas = require("./routes/chamados");
const configurarRotasUsuarios = require("./routes/usuarios");
const express = require("express");

const app = express();
app.use(express.json());

configurarRotas(app);
configurarRotasUsuarios(app);

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
