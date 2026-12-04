const SUPABASE_URL = "https://supabase.co";
const SUPABASE_KEY = "sb_publishable_0hBOyWvQBuxD5Qf04LD1iQ_d-MyQ1GL";

const headersAPI = {
  "apikey": SUPABASE_KEY,
  "Content-Type": "application/json",
  "Prefer": "return=representation"
};

let modoAuth = "login";
let fotoBase64 = null;
let lembrancas = [
  { titulo: "Apresentação do Projeto MEMORA", data: "2026-12-03", tipo: "📸 Foto", descricao: "Apresentamos nosso aplicativo de inovação na escola!" },
  { titulo: "Ideia inicial do aplicativo", data: "2026-11-20", tipo: "🎙️ Áudio", descricao: "Reunião da equipe para definir as funções de pesquisa por IA." }
];

async function carregarDoSupabase() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/lembrancas?select=*&order=id.desc`, { headers: headersAPI });
    const dados = await res.json();
    if (Array.isArray(dados) && dados.length > 0) {
      lembrancas = dados;
      renderizarLembrancas();
    }
  } catch (e) { console.error(e); }
}

function mudarTela(nomeTela) {
  document.querySelectorAll(".tela").forEach(t => t.classList.remove("ativa"));
  document.querySelectorAll(".bottom-nav button").forEach(b => b.classList.remove("ativo"));
  document.getElementById("tela-" + nomeTela).classList.add("ativa");
  document.getElementById("btn-" + nomeTela).classList.add("ativo");
  if (nomeTela === "inicio") renderizarLembrancas();
  if (nomeTela === "pesquisa") filtrarLembrancas();
}

function criarHTMLCard(item) {
  const imgTag = item.imagem ? `<img src="${item.imagem}" alt="Lembrança">` : "";
  return `
    <div class="card">
      <div class="card-topo"><span>📅 ${item.data}</span><span>${item.tipo}</span></div>
      <h3>${item.titulo}</h3>
      <p>${item.descricao || ""}</p>
      ${imgTag}
    </div>
  `;
}

function renderizarLembrancas() {
  document.getElementById("lista-lembrancas").innerHTML = lembrancas.map(criarHTMLCard).join("");
}

function filtrarLembrancas() {
  const termo = document.getElementById("campo-busca").value.toLowerCase();
  const filtradas = lembrancas.filter(item =>
    (item.titulo || "").toLowerCase().includes(termo) ||
    (item.descricao || "").toLowerCase().includes(termo) ||
    (item.data || "").includes(termo)
  );
  document.getElementById("resultados-busca").innerHTML = filtradas.map(criarHTMLCard).join("");
}

function prepararFoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      const max = 600;
      const scale = Math.min(max / img.width, max / img.height, 1);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      fotoBase64 = canvas.toDataURL("image/jpeg", 0.7);
      const preview = document.getElementById("preview-foto");
      preview.src = fotoBase64;
      preview.style.display = "block";
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function salvarLembranca(event) {
  event.preventDefault();
  const btn = document.getElementById("btn-salvar");
  btn.innerText = "Salvando...";
  btn.disabled = true;

  const nova = {
    titulo: document.getElementById("input-titulo").value,
    data: document.getElementById("input-data").value,
    tipo: fotoBase64 ? "📸 Foto" : document.getElementById("input-tipo").value,
    descricao: document.getElementById("input-descricao").value,
    imagem: fotoBase64
  };

  const res = await fetch(`${SUPABASE_URL}/rest/v1/lembrancas`, {
    method: "POST",
    headers: headersAPI,
    body: JSON.stringify(nova)
  });

  if (res.ok) {
    document.getElementById("form-lembranca").reset();
    document.getElementById("preview-foto").style.display = "none";
    fotoBase64 = null;
    await carregarDoSupabase();
    mudarTela("inicio");
  } else {
    alert("Erro ao salvar no Supabase.");
  }
  btn.innerText = "Salvar Lembrança";
  btn.disabled = false;
}

async function autenticarUsuario(event) {
  event.preventDefault();
  const email = document.getElementById("auth-email").value.trim().toLowerCase();
  const senha = document.getElementById("auth-senha").value;

  if (modoAuth === "cadastro") {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/usuarios`, {
      method: "POST",
      headers: headersAPI,
      body: JSON.stringify({ email, senha })
    });
    if (res.ok) {
      localStorage.setItem("memora_user", email);
      atualizarTelaPerfil();
      alert("Conta criada e salva no banco com sucesso!");
    } else {
      alert("Esse e-mail já possui cadastro! Clique em 'Entrar na Conta'.");
    }
  } else {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/usuarios?email=eq.${encodeURIComponent(email)}&senha=eq.${encodeURIComponent(senha)}`, {
      headers: headersAPI
    });
    const dados = await res.json();
    if (Array.isArray(dados) && dados.length > 0) {
      localStorage.setItem("memora_user", email);
      atualizarTelaPerfil();
      alert("Login realizado com sucesso!");
    } else {
      alert("E-mail ou senha incorretos.");
    }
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

function sairConta() {
  localStorage.removeItem("memora_user");
  atualizarTelaPerfil();
}

renderizarLembrancas();
atualizarTelaPerfil();
carregarDoSupabase();
