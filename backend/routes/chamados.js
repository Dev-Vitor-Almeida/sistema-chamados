const conexao = require("../banco")
const bcrypt = require("bcrypt")

function configurarRotas(app){      
app.get("/chamados", (req, res) => {
    conexao.query("SELECT * FROM chamados", (erro, resultados) => {
        if(erro){
            console.error("Erro ao buscar chamados:", erro.message);
            return res.status(500).json({
                erro: "Erro ao buscar chamados."
            });
        }

        res.status(200).json(resultados)
    })
})


app.get("/chamados/:idChamado", (req, res) => {
    conexao.query(
        "SELECT * FROM chamados WHERE id = ?",
        [req.params.idChamado],
        (erro, resultados) => {
            if(erro) {
                console.error("Erro ao buscar chamado:", erro.message);
                return res.status(500).json({
                    mensagem: "Erro ao buscar chamado."
                })
            }

            if(resultados.length === 0) {
                return res.status(404).json({
                    mensagem: "Chamado não encontrado"
                })
            }
            res.status(200).json(resultados[0]);
        } 
    )    
})


app.patch("/chamados/:idChamado", (req,res) =>{

    let camposAtualizados = {};

    //Verifica os campos que foram enviados na requisição
    if(req.body.titulo !== undefined){
        camposAtualizados.titulo = req.body.titulo;
    }

    if(req.body.descricao !== undefined){
        camposAtualizados.descricao = req.body.descricao;
    }

    if(req.body.status !== undefined){
        camposAtualizados.status = req.body.status;
    }

    //Verifica se algum campo foi enviado para a atualização
    if (Object.keys(camposAtualizados).length === 0) {
        return res.status(400).json({
            mensagem: "Nenhum campo foi enviado para atualização!"
        });
    }

    //valida o titulo, se tenha sido enviado
    if(camposAtualizados.titulo !== undefined){
        
        //verifica se é um texto
        if(typeof camposAtualizados.titulo !== "string"){
            return res.status(400).json({
                mensagem: "O título deve ser um texto"
            })
        }

        //impede que o titilo seja enviado vazio ou só com espaços
        if (!camposAtualizados.titulo.trim()) {
             return res.status(400).json({
             mensagem: "O título não pode estar vazio"
            });
        }  
    }

    //valida a descrição se ela foi enviada
    if(camposAtualizados.descricao !== undefined){
        
        //verifica se ela é um texto
        if(typeof camposAtualizados.descricao !== "string"){
                return res.status(400).json({
                    mensagem: "A descrição deve ser um texto"
                })
            }

            //verifica se não está vazia
            if(!camposAtualizados.descricao.trim()){
                return res.status(400).json({
                mensagem: "A descrição não pode ficar vazia"
            })
        }
    }

    //valida se o status foi enviado
    if(camposAtualizados.status !== undefined){
        
        //verifica se é um texto
        if(typeof camposAtualizados.status !== "string"){
            return res.status(400).json({
                mensagem: "O status deve ser um  texto"
            })
        }

        //verifica se o status corresponde a uma das opções permitidas
        if(camposAtualizados.status !=="Aberto" && camposAtualizados.status !== "Em andamento" && camposAtualizados.status !== "Concluído"){
            return res.status(400).json({
                mensagem: "Status inválido"
            })
        }
    }

    const campos = Object.keys(camposAtualizados);

    const sqlCampos = campos.map(campo => `${campo} = ?`)

    const sql = sqlCampos.join(", ");

    const valorCampos = Object.values(camposAtualizados);

    valorCampos.push(req.params.idChamado)

    conexao.query(`UPDATE chamados SET ${sql} WHERE id = ?`, valorCampos,
    (erro, resultado) => {
        if(erro){
            console.error("Erro na operação:", erro.message)
            return res.status(500).json({
                mensagem: "Erro ao executar a operação"
            })
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Chamado não encontrado"
            })
        }

        return res.status(200).json({
            mensagem: "Chamado atualizado com sucesso!"
        })
    }
    )
})


app.delete("/chamados/:idChamado", (req, res) =>{
    conexao.query("DELETE FROM chamados WHERE id = ?", 
        [req.params.idChamado],
        (erro, resultado) =>{
            if(erro){
                console.error("Erro ao excluir chamado:", erro.message);

                return res.status(500).json({
                    mensagem: "Erro ao excluir chamado."
                })
            }

            
            if(resultado.affectedRows === 0){
                return res.status(404).json({
                    mensagem: "Nenhum chamado foi encontrado"
                })
            }

            res.status(200).json({
                mensagem: "Chamado excluído com sucesso!"
            });
        }
    )
})

app.post("/chamados", (req, res) => {
    if(typeof req.body.titulo !== "string"){
        return res.status(400).json({
            mensagem: "O título deve ser um texto"
        })
    }    
    
    if(!req.body.titulo || !req.body.titulo.trim()){
        return res.status(400).json({
            mensagem: "O título é obrigatório"
        })
    }

    if(typeof req.body.descricao !== "string"){
        return res.status(400).json({
            mensagem: "A descrição deve ser um texto"
        })
    }

    if(!req.body.descricao || !req.body.descricao.trim()){
        return res.status(400).json({
            mensagem: "Descrição obrigatória"
        })
    }

    if(typeof req.body.status !=="string"){
        return res.status(400).json({
            mensagem: "O status deve ser um texto"
        })
    }

    if(req.body.status !== "Aberto" && req.body.status !== "Em andamento" && req.body.status !== "Concluído"){
        return res.status(400).json({
            mensagem: "Status inválido"
        })
    }

    conexao.query("SELECT id FROM chamados WHERE titulo = ? and descricao = ? LIMIT 1",
    [req.body.titulo, req.body.descricao],
    (erro, resultados) => {
        if(erro){
            console.error("Erro na operação:", erro.message);

            return res.status(500).json({
                mensagem: "Erro ao verificar chamado"
            })
        }

        if(resultados.length > 0){
            return res.status(400).json({
                mensagem:"Já existe um chamado com esse título e descrição!"
            })
        }

        conexao.query("INSERT INTO chamados (titulo, descricao, status) VALUES (?, ?, ?)", 
        [req.body.titulo, req.body.descricao, req.body.status],
        (erro, resultado) => {
            if(erro){
                console.error("Erro ao criar chamado:", erro.message)

                return res.status(500).json({
                    mensagem: "Erro ao criar chamado."
                })
            }

            res.status(201).json({
                mensagem: "Chamado criado com sucesso!",
                chamado: {
                    id: resultado.insertId,
                    titulo: req.body.titulo,
                    descricao: req.body.descricao,
                    status: req.body.status
                }
            });
        }
    );   
    });
 });

 
 app.post("/usuarios", async (req, res) => {
    const {nome, email, senha} = req.body

    if(nome === undefined || email === undefined || senha === undefined){
        return res.status(400).json({
            mensagem: "Todos os campos são obrigatórios"
        })
    }

    
    if(typeof nome !== "string" || typeof email   !== "string" || typeof senha !=="string"){
        return res.status(400).json({
            mensagem: "Todos os campos devem conter textos"
        })
    }

    if(!nome.trim() || !email.trim() || !senha.trim()){
        return res.status(400).json({
            mensagem: "Todos os campos devem ser descritos"
        })
    }

    conexao.query("SELECT * FROM usuarios WHERE email = ?",
        [email], async (erro, resultado) =>{
            if(erro){
                console.error("Erro ao consultar usuários:", erro.message)

                return res.status(500).json({
                    mensagem: "Erro ao cadastrar email"
                })
            }

            if(resultado.length > 0){
            return res.status(409).json({
                mensagem: "Email já cadastrado"
            })
        }
            const senhaHash = await bcrypt.hash(senha, 12)

            conexao.query("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)",
        [nome, email, senhaHash], (erro, resposta) => {
            if(erro){
                console.error("Erro ao cadastrar usuário:",erro.message)

                return res.status(500).json({
                    mensagem: "Erro ao cadastrar usuário"
                })
            }

            const idUsuario = resposta.insertId
            return res.status(201).json({
                mensagem: "Usuário criado com sucesso!",
                id: idUsuario
            })
        })

    })    

    
})


}

module.exports = configurarRotas