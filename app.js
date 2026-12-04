const SUPABASE_URL = "https://vfivphyktunheisozlbb.supabase.co";
const SUPABASE_KEY = "sb_publishable_0hBOyWvQBuxD5Qf04LD1iQ_d-MyQ1GL";


let supabaseClient = null;
if (SUPABASE_URL.startsWith("http")) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

// Dados iniciais de exemplo para funcionar imediatamente
let lembrancas = JSON.parse(localStorage.getItem("memora_dados")) || [
  {
    id: 1,
    titulo: "Apresentação do Projeto MEMORA",
    data: "2026-12-03",
    tipo: "📸 Foto",
    descricao: "Apresentamos nosso aplicativo de inovação na escola!"
  },
  {
    id: 2,
    titulo: "Ideia inicial do aplicativo",
    data: "2026-11-20",
    tipo: "🎙️ Áudio",
    descricao: "Reunião da equipe para definir as funções de pesquisa por IA."
  }
];

// Trocar entre as 4 telas
function mudarTela(nomeTela) {
  document.querySelectorAll(".tela").forEach(t => t.classList.remove("ativa"));
  document.querySelectorAll(".bottom-nav button").forEach(b => b.classList.remove("ativo"));

  document.getElementById("tela-" + nomeTela).classList.add("ativa");
  document.getElementById("btn-" + nomeTela).classList.add("ativo");

  if (nomeTela === "inicio") renderizarLembrancas();
  if (nomeTela === "pesquisa") filtrarLembrancas();
}

// Mostrar lembranças na tela inicial
function renderizarLembrancas() {
  const container = document.getElementById("lista-lembrancas");
  container.innerHTML = "";

  lembrancas.forEach(item => {
    container.innerHTML += `
      <div class="card">
        <div class="card-topo">
          <span>📅 ${item.data}</span>
          <span>${item.tipo}</span>
        </div>
        <h3>${item.titulo}</h3>
        <p>${item.descricao}</p>
      </div>
    `;
  });
}

// Pesquisar lembranças
function filtrarLembrancas() {
  const termo = document.getElementById("campo-busca").value.toLowerCase();
  const container = document.getElementById("resultados-busca");
  container.innerHTML = "";

  const filtradas = lembrancas.filter(item =>
    item.titulo.toLowerCase().includes(termo) ||
    item.descricao.toLowerCase().includes(termo) ||
    item.data.includes(termo)
  );

  filtradas.forEach(item => {
    container.innerHTML += `
      <div class="card">
        <div class="card-topo">
          <span>📅 ${item.data}</span>
          <span>${item.tipo}</span>
        </div>
        <h3>${item.titulo}</h3>
        <p>${item.descricao}</p>
      </div>
    `;
  });
}

// Salvar nova lembrança (Local + Supabase)
async function salvarLembranca(event) {
  event.preventDefault();

  const nova = {
    id: Date.now(),
    titulo: document.getElementById("input-titulo").value,
    data: document.getElementById("input-data").value,
    tipo: document.getElementById("input-tipo").value,
    descricao: document.getElementById("input-descricao").value
  };

  lembrancas.unshift(nova);
  localStorage.setItem("memora_dados", JSON.stringify(lembrancas));

  // Se o Supabase estiver configurado, salva na nuvem também
  if (supabaseClient) {
    await supabaseClient.from("lembrancas").insert([nova]);
  }

  document.getElementById("form-lembranca").reset();
  mudarTela("inicio");
}

// Iniciar mostrando a linha do tempo
renderizarLembrancas();
