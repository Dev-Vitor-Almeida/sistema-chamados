const bcrypt = require("bcrypt");
const conexao = require("../banco");

function configurarRotasUsuarios(app) {
  app.post("/usuarios", async (req, res) => {
    const { nome, email, senha } = req.body;

    if (nome === undefined || email === undefined || senha === undefined) {
      return res.status(400).json({
        mensagem: "Todos os campos são obrigatórios",
      });
    }

    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof senha !== "string"
    ) {
      return res.status(400).json({
        mensagem: "Todos os campos devem conter textos",
      });
    }

    if (!nome.trim() || !email.trim() || !senha.trim()) {
      return res.status(400).json({
        mensagem: "Todos os campos devem ser descritos",
      });
    }

    conexao.query(
      "SELECT * FROM usuarios WHERE email = ?",
      [email],
      async (erro, resultado) => {
        if (erro) {
          console.error("Erro ao consultar usuários:", erro.message);

          return res.status(500).json({
            mensagem: "Erro ao cadastrar email",
          });
        }

        if (resultado.length > 0) {
          return res.status(409).json({
            mensagem: "Email já cadastrado",
          });
        }
        const senhaHash = await bcrypt.hash(senha, 12);

        conexao.query(
          "INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)",
          [nome, email, senhaHash],
          (erro, resposta) => {
            if (erro) {
              console.error("Erro ao cadastrar usuário:", erro.message);

              return res.status(500).json({
                mensagem: "Erro ao cadastrar usuário",
              });
            }

            const idUsuario = resposta.insertId;
            return res.status(201).json({
              mensagem: "Usuário criado com sucesso!",
              id: idUsuario,
            });
          },
        );
      },
    );
  });

  app.post("/usuarios/login", async (req, res) => {
    const { email, senha } = req.body;

    if (email === undefined || senha === undefined) {
      return res.status(400).json({
        mensagem: "Todos os campos são obrigatórios",
      });
    }

    if (typeof email !== "string" || typeof senha !== "string") {
      return res.status(400).json({
        mensagem: "Os campos devem ser textos",
      });
    }

    if (!email.trim() || !senha.trim()) {
      return res.status(400).json({
        mensagem: "Todos os campos devem ser descritos",
      });
    }

    conexao.query(
      "SELECT * FROM usuarios WHERE email = ?",
      [email],
      async (erro, resultado) => {
        if (erro) {
          console.error("Erro ao consultar email:", erro.message);

          return res.status(500).json({
            mensagem: "Erro ao consultar email",
          });
        }

        if (resultado.length === 0) {
          return res.status(401).json({
            mensagem: "Email ou senha incorretos",
          });
        }

        const senhaValida = await bcrypt.compare(senha, resultado[0].senha);

        if (senhaValida === false) {
          return res.status(401).json({
            mensagem: "Email ou senha incorretos",
          });
        }

        return res.status(200).json({
          mensagem: "Login realizado com sucesso",
        });
      },
    );
  });
}

module.exports = configurarRotasUsuarios;
