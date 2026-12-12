const bcrypt = require("bcrypt");

async function criarHash(senha){
    const saltRounds = 12
    const hash = await bcrypt.hash(senha, saltRounds)

    return hash
}

async function executar(){
    const senhaDigitada = "abobora"

    const hashGerado = await criarHash(senhaDigitada)
    console.log(`Hash gerado: ${hashGerado}`)

    const senhaFalse = "vitola"

    const senhaCorreta = await bcrypt.compare(
        senhaFalse,
        hashGerado
    )
    console.log(senhaCorreta)
}

executar()

