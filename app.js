const SUPABASE_URL = "https://vfivphyktunheisozlbb.supabase.co";
const SUPABASE_KEY = "sb_publishable_0hBOyWvQBuxD5Qf04LD1iQ_d-MyQ1GL";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let modoAuth = "login";
let lembrancas = [
  { titulo: "Apresentação do Projeto MEMORA", data: "2026-12-03", tipo: "📸 Foto", descricao: "Apresentamos nosso aplicativo de inovação na escola!" },
  { titulo: "Ideia inicial do aplicativo", data: "2026-11-20", tipo: "🎙️ Áudio", descricao: "Reunião da equipe para definir as funções de pesquisa por IA." }
];

async function carregarDoSupabase() {
  const { data, error } = await supabaseClient
    .from("lembrancas")
    .select("*")
    .order("id", { ascending: false });

  if (!error && data && data.length > 0) {
    lembrancas = data;
    renderizarLembrancas();
  }
}

function mudarTela(nomeTela) {
  document.querySelectorAll(".tela").forEach(t => t.classList.remove("ativa"));
  document.querySelectorAll(".bottom-nav button").forEach(b => b.classList.remove("ativo"));
  document.getElementById("tela-" + nomeTela).classList.add("ativa");
  document.getElementById("btn-" + nomeTela).classList.add("ativo");
  if (nomeTela === "inicio") renderizarLembrancas();
  if (nomeTela === "pesquisa") filtrarLembrancas();
}

function renderizarLembrancas() {
  document.getElementById("lista-lembrancas").innerHTML = lembrancas.map(item => `
    <div class="card">
      <div class="card-topo"><span>📅 ${item.data}</span><span>${item.tipo}</span></div>
      <h3>${item.titulo}</h3>
      <p>${item.descricao || ""}</p>
    </div>
  `).join("");
}

function filtrarLembrancas() {
  const termo = document.getElementById("campo-busca").value.toLowerCase();
  const filtradas = lembrancas.filter(item =>
    (item.titulo || "").toLowerCase().includes(termo) ||
    (item.descricao || "").toLowerCase().includes(termo) ||
    (item.data || "").includes(termo)
  );
  document.getElementById("resultados-busca").innerHTML = filtradas.map(item => `
    <div class="card">
      <div class="card-topo"><span>📅 ${item.data}</span><span>${item.tipo}</span></div>
      <h3>${item.titulo}</h3>
      <p>${item.descricao || ""}</p>
    </div>
  `).join("");
}

async function salvarLembranca(event) {
  event.preventDefault();
  const btn = document.getElementById("btn-salvar");
  btn.innerText = "Salvando...";
  btn.disabled = true;

  const nova = {
    titulo: document.getElementById("input-titulo").value,
    data: document.getElementById("input-data").value,
    tipo: document.getElementById("input-tipo").value,
    descricao: document.getElementById("input-descricao").value
  };

  const { error } = await supabaseClient.from("lembrancas").insert([nova]);

  if (!error) {
    document.getElementById("form-lembranca").reset();
    await carregarDoSupabase();
    mudarTela("inicio");
  } else {
    alert("Erro ao salvar: " + error.message);
  }
  btn.innerText = "Salvar Lembrança";
  btn.disabled = false;
}

async function autenticarUsuario(event) {
  event.preventDefault();
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-senha").value;

  let resultado;
  if (modoAuth === "cadastro") {
    resultado = await supabaseClient.auth.signUp({ email, password });
  } else {
    resultado = await supabaseClient.auth.signInWithPassword({ email, password });
  }

  if (resultado.error) {
    alert("Erro: " + resultado.error.message);
  } else {
    localStorage.setItem("memora_user", email);
    atualizarTelaPerfil();
    alert(modoAuth === "cadastro" ? "Conta criada e conectada com sucesso!" : "Login realizado com sucesso!");
  }
}

function atualizarTelaPerfil() {
  const user = localStorage.getItem("memora_user");
  document.getElementById("perfil-deslogado").style.display = user ? "none" : "block";
  document.getElementById("perfil-logado").style.display = user ? "block" : "none";
  if (user) {
    document.getElementById("usuario-email").innerText = user;
    document.getElementById("avatar-letra").innerText = user[0].toUpperCase();
  }
}

async function sairConta() {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("memora_user");
  atualizarTelaPerfil();
}

renderizarLembrancas();
atualizarTelaPerfil();
carregarDoSupabase();