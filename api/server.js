import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';

const PORT = process.env.PORT || 3000;
const { Pool } = pg;

const app = express();
app.use(cors());
app.use(express.json());

const poolUsuarios = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.get("/", function (req, res) {
  res.send(`API online. Host do banco: ${pool.options.host}`);
});

app.post("/corridas", async function (req, res){
  const { usuario_id, distancia_km, tempo_min, cidade } = req.body;
  let nomeUsuario = null;

  try{
    

    const reqq = await poolUsuarios.query("SELECT nome_completo FROM registro WHERE ID = $1", 
      [Number(usuario_id)]);
      nomeUsuario = reqq.rows[0]?.nome_completo ?? null;
      // QUE BAGUNÇA DO CARALHO// ARRUMAR COMO O ID DO USUARIO UMA VEZ QUE ISSO E TESTE
  }catch(errUsuario){
    console.log(errUsuario);
  }

  if (!usuario_id) {
    return res.status(400).json({
      sucesso: false,
      mensagem: "ID do usuário é obrigatório."
    });
  }

  if(!cidade){
    return res.status(400).json({
      sucesso: false,
      mensagem: "Cidade não existe."
    })
    
  }
  if(!(Number(distancia_km) > 0) || !(Number(tempo_min) > 0)){
    return res.status(400).json({
      sucesso: false,
      mensagem: "Distancia e tempo precisam ser maiores que 0."
    })
  }

  try{
    const corrida = await pool.query(
      "INSERT INTO corridas(usuario_id, distancia_km, tempo_min, cidade) VALUES($1, $2, $3, $4) RETURNING *",
      [Number(usuario_id), Number(distancia_km), Number(tempo_min), cidade.toLowerCase()]
    );
    
      return res.status(201).json({
        sucesso: true,
        mensagem: "Corrida registrada",
        corrida: corrida.rows[0],
        cidade: cidade.toLowerCase(),
        tempo: tempo_min,
        distancia: distancia_km,
        nome: nomeUsuario
        
      });
      
  }catch(erro){

    if (erro.code === "23503") {
      return res.status(400).json({
        sucesso: false,
        mensagem: "Usuário não encontrado."
      });
    }

    console.error("Erro ao registrar corrida:", erro);
    return res.status(500).json({
      sucesso: false,
      mensagem: "Erro interno no servidor."
    });
  }

});

app.post("/login", async function (req, res) {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({
      sucesso: false,
      mensagem: "Email e senha são obrigatórios."
    });
  }

  try {
    const usuario = await pool.query(
      "SELECT id, nome_completo, email, senha FROM registro WHERE email = $1",
      [email.trim().toLowerCase()]
    );

    if (usuario.rows.length === 0) {
      return res.status(401).json({
        sucesso: false,
        mensagem: "Email ou senha inválidos."
      });
    }

    const user = usuario.rows[0];

    if (user.senha !== senha) {
      return res.status(401).json({
        sucesso: false,
        mensagem: "Email ou senha inválidos."
      });
    }

    return res.status(200).json({
      sucesso: true,
      mensagem: "Login realizado com sucesso.",
      usuario: {
        id: user.id,
        nome_completo: user.nome_completo,
        email: user.email
      }
    });
  } catch (erro) {
    console.error("Erro ao fazer login:", erro);
    return res.status(500).json({
      sucesso: false,
      mensagem: "Erro interno no servidor."
    });
  }
});

app.post("/registro", async function (req, res) {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: "Nome, email e senha são obrigatórios.", sucesso: false
     });
  }

  try{
    const usuarioExistente = await pool.query("SELECT id FROM registro WHERE email = $1", [email.trim().toLowerCase()]);

    if(usuarioExistente.rows.length > 0){
      return res.status(400).json({
        sucesso: false,
        mensagem: "Email já existente."
      })
    }
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ sucesso: false, mensagem: 'Erro interno no servidor.' });
  }

  try {
    // Dica: em produção, gere um hash da senha (ex.: com bcrypt) antes de salvar
    const resultado = await pool.query(
      "INSERT INTO registro (nome_completo, email, senha) VALUES ($1, $2, $3) RETURNING id, nome_completo, email",
      [nome, email, senha]
    );

    return res.status(201).json({
    sucesso: true,
    mensagem: "Conta criada com sucesso.",
    usuario: resultado.rows[0]
  });

  } catch (erro) {
    console.error("Erro ao criar conta:", erro);
    return res.status(500).json({ erro: "Erro ao criar conta." });
  }
});

app.listen(PORT, function () {
  console.log(`API rodando na porta ${PORT}`);
});