const STORAGE_KEY = "revisoesPMMG_v4";

// agora inclui 1 dia
const INTERVALS = [1, 7, 15, 30, 45, 60, 75, 90, 105, 120, 135];

document.addEventListener("DOMContentLoaded", () => {
  const disciplinaSelect = document.getElementById("disciplinaSelect");
  const conteudoInput = document.getElementById("conteudoInput");
  const linkInput = document.getElementById("linkInput");
  const dataInput = document.getElementById("dataInput");
  const addButton = document.getElementById("addButton");
  const clearAllBtn = document.getElementById("clearAll");
  const toggleThemeBtn = document.getElementById("toggleTheme");

  dataInput.value = new Date().toISOString().slice(0, 10);

  let state = loadState();
  renderAll();

  addButton.addEventListener("click", () => {
    const disciplina = disciplinaSelect.value;
    const conteudo = conteudoInput.value.trim();
    const link = linkInput.value.trim();
    const data = dataInput.value;

    if (!disciplina) return alert("Escolha a disciplina!");
    if (!conteudo) return alert("Digite o conteúdo!");
    if (!data) return alert("Escolha a data!");

    const item = {
      id: Date.now().toString(36),
      conteudo,
      link,
      dataBase: data,
      createdAt: new Date().toISOString()
    };

    state[disciplina].push(item);
    saveState();
    renderAll();

    conteudoInput.value = "";
    linkInput.value = "";
    dataInput.value = new Date().toISOString().slice(0, 10);
  });

  clearAllBtn.addEventListener("click", () => {
    if (!confirm("Apagar tudo?")) return;
    state = createEmptyState();
    saveState();
    renderAll();
  });

  toggleThemeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("temaPMMG", document.body.classList.contains("dark") ? "dark" : "light");
  });

  if (localStorage.getItem("temaPMMG") === "dark") {
    document.body.classList.add("dark");
  }

  function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    try {
      const parsed = JSON.parse(raw);
      return Object.assign(createEmptyState(), parsed);
    } catch {
      return createEmptyState();
    }
  }

  function createEmptyState() {
    return {
      portugues: [],
      matematica: [],
      ingles: [],
      direito: [],
      literatura: []
    };
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function deleteItem(disciplina, id) {
    state[disciplina] = state[disciplina].filter(it => it.id !== id);
    saveState();
    renderAll();
  }

  function calcularRevisoes(isoDate) {
    const base = new Date(isoDate + "T00:00:00");
    return INTERVALS.map(days => {
      const d = new Date(base);
      d.setDate(d.getDate() + days);
      return {
        days,
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("pt-BR")
      };
    });
  }

  function renderAll() {
    renderList("portugues", "lista-portugues");
    renderList("matematica", "lista-matematica");
    renderList("ingles", "lista-ingles");
    renderList("direito", "lista-direito");
    renderList("literatura", "lista-literatura");
  }

  function renderList(key, elId) {
    const ul = document.getElementById(elId);
    ul.innerHTML = "";

    const arr = state[key];
    if (!arr || arr.length === 0) {
      ul.innerHTML = `<li class="item"><div class="item-left" style="color:var(--muted)">Nenhum registro</div></li>`;
      return;
    }

    const sorted = [...arr].sort((a,b) => new Date(b.dataBase) - new Date(a.dataBase));

    sorted.forEach(it => {
      const li = document.createElement("li");
      li.className = "item";

      const left = document.createElement("div");
      left.className = "item-left";

      const titulo = document.createElement("strong");

      if (it.link) {
        titulo.innerHTML = `${it.conteudo} — (${it.dataBase}) <a href="${it.link}" target="_blank">abrir</a>`;
      } else {
        titulo.textContent = `${it.conteudo} — (${it.dataBase})`;
      }

      const revDiv = document.createElement("div");
      revDiv.className = "revisoes";

      const revisoes = calcularRevisoes(it.dataBase);
      const hoje = new Date().toISOString().slice(0,10);

      revisoes.forEach(r => {
        const passed = r.iso <= hoje;
        const span = document.createElement("div");
        span.textContent = `${passed ? "✔️ " : ""}${r.days} dias → ${r.label}`;
        if (passed) span.style.opacity = "0.7";
        revDiv.appendChild(span);
      });

      left.appendChild(titulo);
      left.appendChild(revDiv);

      const actions = document.createElement("div");
      actions.className = "actions";

      const resetBtn = document.createElement("button");
      resetBtn.className = "btn small";
      resetBtn.textContent = "Marcar hoje";
      resetBtn.addEventListener("click", () => {
        if (!confirm("Marcar como estudado hoje?")) return;
        it.dataBase = new Date().toISOString().slice(0,10);
        saveState();
        renderAll();
      });

      const delBtn = document.createElement("button");
      delBtn.className = "btn delete";
      delBtn.textContent = "Excluir";
      delBtn.addEventListener("click", () => {
        if (!confirm("Excluir registro?")) return;
        deleteItem(key, it.id);
      });

      actions.appendChild(resetBtn);
      actions.appendChild(delBtn);

      li.appendChild(left);
      li.appendChild(actions);
      ul.appendChild(li);
    });
  }
});
