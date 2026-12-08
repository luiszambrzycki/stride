const authUI = {
  aviso: document.getElementById("aviso"),
  inputs: {
    nome: document.getElementById("inputNome"),
    email: document.getElementById("inputEmail"),
    senha: document.getElementById("inputSenha")
  },
  botoes: {
    criarConta: document.getElementById("btnCriarConta"),
    login: document.getElementById("btnLogin")
  }
};

const addMarco = document.getElementById("btnEnviar");

function validarCampos() {
  const nome = authUI.inputs.nome.value.trim();
  const email = authUI.inputs.email.value.trim().toLowerCase();
  const senha = authUI.inputs.senha.value;

  if (!nome || !email || !senha) {
    authUI.aviso.textContent = "Preencha todos os dados!";
    return false;
  }

  if (!email.includes("@") || !email.includes(".")) {
    authUI.aviso.textContent = "Digite um e-mail válido.";
    return false;
  }

  if (!nome.includes(" ")) {
    authUI.aviso.textContent = "Digite seu nome completo.";
    return false;
  }

  if (senha.length < 8) {
    authUI.aviso.textContent = "Sua senha precisa ter pelo menos 8 caracteres.";
    return false;
  }

  authUI.aviso.textContent = "";
  return true;
}

async function criarConta() {
  if (!validarCampos()) {
    return;
  }

  const nome = authUI.inputs.nome.value.trim();
  const email = authUI.inputs.email.value.trim().toLowerCase();
  const senha = authUI.inputs.senha.value;

  try {
    const resposta = await fetch("http://localhost:3000/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha })
    });

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {
      authUI.aviso.textContent = resultado.mensagem || "Não foi possível criar a conta.";
      console.log(resposta.status)
      return;
    }

    alert("Conta criada com sucesso!");
    window.location.href = "login.html";
  } catch (erro) {
    authUI.aviso.textContent = "Erro na requisição, verifique o console.";
    console.error(erro);
  }
}

async function login(){
  const email = document.getElementById("loginEmail").value;
  const senha = document.getElementById("loginSenha").value;

  try{
    const req = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha })
    });

    const ans = await req.json();
    
    if (!req.ok || !ans.sucesso) {
      authUI.aviso.textContent = ans.mensagem || "Não foi possível fazer login.";
      console.log(req.status);
      return;
    }

      window.location.href = "stride.html";
    
    } catch (erro) {
      authUI.aviso.textContent = "Erro na requisição, verifique o console.";
      console.log("erro: ", erro);
      }
}

async function marco(){

  const distancia_km = Number(document.getElementById("inputKm").value);
  const cidade = document.getElementById("inputCidade").value;
  const tempo_min = Number(document.getElementById("inputTempo").value);
  const paragrafo = document.getElementById("paragrafo");

  if(!distancia_km || distancia_km < 0){
    paragrafo.innerText = "Digite o valor correto da distancia.";
    return;
  }

  if(!cidade || cidade.length > 30){
    paragrafo.innerText = "Digite uma cidade válida.";
    return;
  }

  if(!tempo_min){
    paragrafo.innerText = "Digite um tempo válido."
    return;
  }

  try{
    const resposta = await fetch("http://localhost:3000/corridas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario_id:1, distancia_km, tempo_min, cidade })
  });

  const dados = await resposta.json();
  paragrafo.textContent =
            `Cidade: ${dados.cidade}\n` +
            `Distancia: ${dados.distancia}\n` +
            `Tempo: ${dados.tempo}\n` +
            `Nome: ${dados.nome}\n`;
  console.log(resposta1);

  
  }catch(erro){
    console.log(erro)
  }
}

authUI.botoes.criarConta?.addEventListener("click", criarConta);
authUI.botoes.login?.addEventListener("click", login);
addMarco.addEventListener("click", marco);