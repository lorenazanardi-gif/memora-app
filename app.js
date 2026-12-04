const SUPABASE_URL = "https://vfivphyktunheisozlbb.supabase.co";
const SUPABASE_KEY = "sb_publishable_0hBOyWvQBuxD5Qf04LD1iQ_d-MyQ1GL";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Dados iniciais caso o banco ainda esteja vazio
const exemplosIniciais = [
  {
    titulo: "Apresentação do Projeto MEMORA",
    data: "2026-12-03",
    tipo: "📸 Foto",
    descricao: "Apresentamos nosso aplicativo de inovação na escola!"
  },
  {
    titulo: "Ideia inicial do aplicativo",
    data: "2026-11-20",
    tipo: "🎙️ Áudio",
    descricao: "Reunião da equipe para definir as funções de pesquisa por IA."
  }
];

let lembrancas = [...exemplosIniciais];

// Buscar lembranças salvas no Supabase ao abrir o app
async function carregarDoSupabase() {
  try {
    const { data, error } = await supabaseClient
      .from("lembrancas")
      .select("*")
      .order("id", { ascending: false });

    if (!error && data && data.length > 0) {
      lembrancas = data;
    }
  } catch (err) {
    console.error("Erro ao carregar:", err);
  }
  renderizarLembrancas();
}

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
        <p>${item.descricao || ""}</p>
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
    (item.titulo && item.titulo.toLowerCase().includes(termo)) ||
    (item.descricao && item.descricao.toLowerCase().includes(termo)) ||
    (item.data && item.data.includes(termo))
  );

  filtradas.forEach(item => {
    container.innerHTML += `
      <div class="card">
        <div class="card-topo">
          <span>📅 ${item.data}</span>
          <span>${item.tipo}</span>
        </div>
        <h3>${item.titulo}</h3>
        <p>${item.descricao || ""}</p>
      </div>
    `;
  });
}

// Salvar nova lembrança no Supabase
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

  if (error) {
    alert("Erro ao salvar no Supabase: " + error.message);
  } else {
    document.getElementById("form-lembranca").reset();
    await carregarDoSupabase();
    mudarTela("inicio");
  }

  btn.innerText = "Salvar Lembrança";
  btn.disabled = false;
}

// Iniciar o app
renderizarLembrancas();
carregarDoSupabase();