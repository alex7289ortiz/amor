const STORAGE_KEY = "corazonAlexanderState:v1";
const ALEX_GPT_STORAGE_KEY = "alexGPTParaReina:v1";
const LEVEL_REWARD_STORAGE_KEY = "corazonAlexanderRewards:v1";
const CENTRAL_PHRASE = "Juntos somos la temperatura exacta donde el amor no se quema ni se enfría.";

const appState = {
  completed: [],
  freeMode: false
};

const levelMeta = [
  { id: 1, icon: "19", title: "Nuestro número 19", description: "Una pista compartida entre abril, julio y el destino.", accent: "#f7cc73", rgb: "247, 204, 115" },
  { id: 2, icon: "🔥", title: "Aries & Cáncer", description: "Fuego, luna, agua y una compatibilidad peligrosa.", accent: "#67c4df", rgb: "103, 196, 223" },
  { id: 3, icon: "🎡", title: "Ruleta del amor", description: "Premios pequeños, sinceros y un poco traviesos.", accent: "#e33a73", rgb: "227, 58, 115" },
  { id: 4, icon: "💗", title: "Sube la temperatura", description: "Una barra emocional, coqueta y cero explícita.", accent: "#ff7a35", rgb: "255, 122, 53" },
  { id: 5, icon: "🚪", title: "Escape Room de Alexander", description: "Cinco puertas para entrar a su corazón.", accent: "#b78cff", rgb: "183, 140, 255" },
  { id: 6, icon: "⭐", title: "Atrapa corazones", description: "Un minijuego táctil de señales bonitas.", accent: "#ff8aba", rgb: "255, 138, 186" },
  { id: 7, icon: "🔮", title: "Máquina del futuro", description: "Pequeñas escenas de un mañana sin apurarlo.", accent: "#8e6cf1", rgb: "142, 108, 241" },
  { id: 8, icon: "🌙", title: "Mini Nosotros", description: "Una mezcla de fuego, ternura y autoridad perdida.", accent: "#f4a7c6", rgb: "244, 167, 198" },
  { id: 9, icon: "💬", title: "AlexGPT para Reina", description: "Una versión digital de Alex para preguntar amor, futuro y dudas.", accent: "#67c4df", rgb: "103, 196, 223" },
  { id: 10, icon: "🎁", title: "Cofre final", description: "El cierre de la aventura y una promesa tranquila.", accent: "#f7cc73", rgb: "247, 204, 115" }
];

const nodes = {
  start: document.querySelector("#start-screen"),
  menu: document.querySelector("#menu-screen"),
  level: document.querySelector("#level-screen"),
  levelGrid: document.querySelector("#levelGrid"),
  levelTitle: document.querySelector("#level-title"),
  levelKicker: document.querySelector("#levelKicker"),
  levelContent: document.querySelector("#levelContent"),
  freeModeToggle: document.querySelector("#freeModeToggle"),
  modeNote: document.querySelector("#modeNote"),
  toast: document.querySelector("#toast"),
  particles: document.querySelector("#particles")
};

let currentLevel = null;
let catchTimer = null;
let catchSpawner = null;
let temperatureTimer = null;

init();

function init() {
  loadState();
  bindGlobalEvents();
  updateProgressUI();
}

function bindGlobalEvents() {
  document.querySelector("#startAdventure").addEventListener("click", () => {
    appState.freeMode = false;
    saveState();
    showMenu();
  });

  document.querySelector("#startFree").addEventListener("click", () => {
    appState.freeMode = true;
    saveState();
    showMenu();
  });

  document.querySelector("#backToMenu").addEventListener("click", showMenu);
  document.querySelector("#resetFromMenu").addEventListener("click", resetAdventure);
  document.querySelector("#resetFromLevel").addEventListener("click", resetAdventure);

  nodes.freeModeToggle.addEventListener("change", event => {
    appState.freeMode = event.target.checked;
    saveState();
    renderMenu();
    updateProgressUI();
  });
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    appState.completed = Array.isArray(parsed.completed) ? parsed.completed : [];
    appState.freeMode = Boolean(parsed.freeMode);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function resetAdventure() {
  stopCatchGame();
  appState.completed = [];
  appState.freeMode = false;
  localStorage.removeItem(ALEX_GPT_STORAGE_KEY);
  localStorage.removeItem(LEVEL_REWARD_STORAGE_KEY);
  saveState();
  showMenu();
  showToast("Aventura reiniciada. El corazón vuelve al inicio.");
}

function showScreen(screen) {
  [nodes.start, nodes.menu, nodes.level].forEach(item => item.classList.remove("is-active"));
  screen.classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showMenu() {
  stopCatchGame();
  currentLevel = null;
  nodes.level.className = "screen";
  nodes.levelContent.className = "level-content";
  renderMenu();
  updateProgressUI();
  showScreen(nodes.menu);
}

function openLevel(id) {
  const meta = levelMeta.find(level => level.id === id);
  if (!meta || !isUnlocked(id)) {
    showToast("Ese nivel todavía está bloqueado. Completa el anterior primero.");
    return;
  }

  stopCatchGame();
  currentLevel = id;
  nodes.levelTitle.textContent = meta.title;
  nodes.levelKicker.textContent = id === 10 ? "Cofre final" : `Nivel ${id}`;
  nodes.level.className = `screen level-theme-${id}`;
  nodes.levelContent.className = `level-content level-theme-${id}`;
  nodes.levelContent.dataset.level = String(id);
  nodes.levelContent.innerHTML = "";
  renderLevel(id);
  updateProgressUI();
  showScreen(nodes.level);
}

function isCompleted(id) {
  return appState.completed.includes(id);
}

function isUnlocked(id) {
  if (appState.freeMode || id === 1) return true;
  if (id === 10) return levelMeta.slice(0, 9).every(level => isCompleted(level.id));
  return isCompleted(id - 1);
}

function completeLevel(id) {
  if (!isCompleted(id)) {
    appState.completed.push(id);
    appState.completed.sort((a, b) => a - b);
    saveState();
  }

  updateProgressUI();
  burst(["❤", "✨", "🌙", "🔥"]);
  vibrate(28);

  const next = id < 10 ? levelMeta.find(level => level.id === id + 1) : null;
  const message = next && isUnlocked(next.id)
    ? `Nivel completado. Se desbloqueó: ${next.title}.`
    : "Nivel completado. Reina acaba de guardar otro pedacito bonito.";

  showToast(message);
  renderLevel(id);
}

function updateProgressUI() {
  const count = appState.completed.length;
  const percent = Math.round((count / 10) * 100);
  const modeLabel = appState.freeMode ? "Modo libre" : "Modo aventura";

  document.querySelector("#progressText").textContent = `Progreso: ${count}/10`;
  document.querySelector("#levelProgressText").textContent = `Progreso: ${count}/10`;
  document.querySelector("#modeText").textContent = modeLabel;
  document.querySelector("#levelModeText").textContent = modeLabel;
  document.querySelector("#progressFill").style.width = `${percent}%`;
  document.querySelector("#levelProgressFill").style.width = `${percent}%`;

  nodes.freeModeToggle.checked = appState.freeMode;
  nodes.modeNote.hidden = !appState.freeMode;
}

function renderMenu() {
  nodes.levelGrid.innerHTML = levelMeta.map(level => {
    const completed = isCompleted(level.id);
    const unlocked = isUnlocked(level.id);
    const status = completed ? "Completado" : unlocked ? "Desbloqueado" : "Bloqueado";
    const statusClass = completed ? "complete" : unlocked ? "" : "locked";
    return `
      <article class="level-card ${unlocked ? "" : "is-locked"}" style="--accent: ${level.accent}; --accent-rgb: ${level.rgb};">
        <div class="level-icon" aria-hidden="true">${level.icon}</div>
        <div class="level-body">
          <span class="level-number">Nivel ${level.id}</span>
          <h3>${level.title}</h3>
          <p>${level.description}</p>
          <div class="card-footer">
            <span class="status-pill ${statusClass}">${status}</span>
            <button class="btn btn-small ${unlocked ? "btn-secondary" : "btn-ghost"}" data-open-level="${level.id}" ${unlocked ? "" : "disabled"}>Entrar</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  nodes.levelGrid.querySelectorAll("[data-open-level]").forEach(button => {
    button.addEventListener("click", () => openLevel(Number(button.dataset.openLevel)));
  });

  updateProgressUI();
}

function renderLevel(id) {
  const renderers = {
    1: renderNumber19,
    2: renderAriesCancer,
    3: renderLoveWheel,
    4: renderTemperature,
    5: renderEscapeRoom,
    6: renderCatchHearts,
    7: renderFutureMachine,
    8: renderMiniNosotros,
    9: renderAlexGPT,
    10: renderFinalChest
  };

  renderers[id]();
}

function completeButton(id, enabled = true, label = "Completar nivel") {
  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.textContent = isCompleted(id) ? "Nivel completado" : label;
  button.disabled = isCompleted(id) || !enabled;
  button.addEventListener("click", () => completeLevel(id));
  return button;
}

function loadLevelRewards() {
  const fallback = { stars: 0, badges: [], wheelInventory: [], wheelSpins: 0 };
  try {
    const parsed = JSON.parse(localStorage.getItem(LEVEL_REWARD_STORAGE_KEY) || "{}");
    return {
      ...fallback,
      ...parsed,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      wheelInventory: Array.isArray(parsed.wheelInventory) ? parsed.wheelInventory : []
    };
  } catch {
    return fallback;
  }
}

function saveLevelRewards(rewards) {
  localStorage.setItem(LEVEL_REWARD_STORAGE_KEY, JSON.stringify(rewards));
}

function awardLevelBadge(key, label, stars = 25) {
  const rewards = loadLevelRewards();
  if (rewards.badges.includes(key)) return false;

  rewards.badges.push(key);
  rewards.stars += stars;
  saveLevelRewards(rewards);
  refreshRewardStats();
  showRewardModal(label, stars);
  showToast(`${label} +${stars} estrellas`);
  burst(["✨", "⭐", "❤"]);
  return true;
}

function showRewardModal(label, stars) {
  const existing = document.querySelector("#rewardModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.className = "reward-modal";
  modal.id = "rewardModal";
  modal.innerHTML = `
    <div class="reward-card">
      <span>Insignia desbloqueada</span>
      <strong>${label}</strong>
      <small>+${stars} estrellas</small>
      <button class="btn btn-secondary btn-small" type="button">Guardar brillo</button>
    </div>
  `;

  modal.querySelector("button").addEventListener("click", () => modal.remove());
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.remove();
  });

  document.body.appendChild(modal);
  setTimeout(() => modal.classList.add("is-visible"), 20);
  setTimeout(() => modal.remove(), 3600);
}

function rewardStatsMarkup() {
  const rewards = loadLevelRewards();
  return `
    <div class="reward-strip">
      <span>Estrellas de misiones: <strong data-reward-stars>${rewards.stars}</strong></span>
      <span>Insignias: <strong data-reward-badges>${rewards.badges.length}</strong></span>
    </div>
  `;
}

function refreshRewardStats() {
  const rewards = loadLevelRewards();
  document.querySelectorAll("[data-reward-stars]").forEach(node => {
    node.textContent = rewards.stars;
  });
  document.querySelectorAll("[data-reward-badges]").forEach(node => {
    node.textContent = rewards.badges.length;
  });
}

function renderNumber19() {
  const numbers = [7, 14, 23, 19, 8, 12, 19, 21, 19, 4, 7];
  const hitMessages = [
    "Primera señal encontrada: Reina nació con fuego. 🔥",
    "Segunda señal encontrada: Alexander nació con luna. 🌙",
    "Tercera señal encontrada: el destino dejó una coincidencia bonita. ✨"
  ];
  let hits = 0;

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro code19-level">
      <span class="mission-signature">Código 19</span>
      <h3>Nuestro número 19</h3>
      <p>Una pista dorada entre abril y julio. ${CENTRAL_PHRASE}</p>

      ${rewardStatsMarkup()}

      <div class="code19-board">
        <article class="code19-card fire">
          <span>Tarjeta Reina</span>
          <strong>Reina Morales Mendiola</strong>
          <p>19 de abril</p>
          <em>Aries 🔥</em>
        </article>

        <div class="code19-core" id="number19">
          <small>Código compartido</small>
          <strong>19</strong>
        </div>

        <article class="code19-card moon">
          <span>Tarjeta Alexander</span>
          <strong>Alexander Ortiz</strong>
          <p>19 de julio</p>
          <em>Cáncer 🌙</em>
        </article>
      </div>

      <div class="destiny-line" id="destinyLine">
        <div class="destiny-point"><span></span><strong>19 de abril — Reina 🔥</strong></div>
        <div class="destiny-connector"></div>
        <div class="destiny-point"><span></span><strong>19 de julio — Alexander 🌙</strong></div>
      </div>

      <div class="message-box hidden" id="numberResult">Código emocional desbloqueado: abril trajo el fuego, julio trajo la luna y el 19 puso la pista. ✨</div>
      <div class="action-row">
        <button class="btn btn-secondary" id="activate19">Activar código 19</button>
        <span id="numberCompleteSlot"></span>
      </div>
    </div>

    <div class="glass-card find19-card">
      <span class="mission-signature">Mini juego</span>
      <h3>Encuentra el 19</h3>
      <p>Toca el número 19 tres veces para completar la señal.</p>
      <div class="number-cloud" id="numberCloud">
        ${numbers.map((number, index) => `<button class="floating-number" type="button" data-number="${number}" data-index="${index}">${number}</button>`).join("")}
      </div>
      <p class="message-box" id="find19Feedback">El destino escondió tres señales.</p>
    </div>
  `;

  const slot = document.querySelector("#numberCompleteSlot");
  slot.appendChild(completeButton(1, isCompleted(1)));

  document.querySelector("#activate19").addEventListener("click", () => {
    document.querySelector("#number19").classList.add("activated");
    document.querySelector("#numberResult").classList.remove("hidden");
    document.querySelector("#destinyLine").classList.add("is-active");
    awardLevelBadge("signal19", "Señal del destino ✨", 25);
    slot.innerHTML = "";
    slot.appendChild(completeButton(1, true));
    burst(["19", "🔥", "🌙", "✨"]);
  });

  document.querySelectorAll(".floating-number").forEach(button => {
    button.addEventListener("click", () => {
      const feedback = document.querySelector("#find19Feedback");
      if (button.dataset.number !== "19") {
        feedback.textContent = "Ese no era, Reina. El destino dejó una pista más clara. 😅";
        button.classList.add("is-wrong");
        setTimeout(() => button.classList.remove("is-wrong"), 420);
        return;
      }

      if (button.classList.contains("is-found")) return;
      button.classList.add("is-found");
      feedback.textContent = hitMessages[hits];
      hits += 1;
      burst(["19", "✨"]);

      if (hits >= 3) {
        feedback.textContent = "El número 19 no promete nada… pero cuando aparece dos veces, se vuelve difícil ignorarlo. ❤️";
        document.querySelector("#destinyLine").classList.add("is-active");
        awardLevelBadge("signal19", "Señal del destino ✨", 25);
        slot.innerHTML = "";
        slot.appendChild(completeButton(1, true));
      }
    });
  });
}

function renderAriesCancer() {
  let balance = 50;
  let analysisRunning = false;

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro zodiac-level">
      <span class="mission-signature">Fuego de Aries + luna de Cáncer</span>
      <h3>Aries & Cáncer</h3>
      <p class="zodiac-subtitle">Fuego que impulsa. Luna que sostiene.</p>
      <h3>Reina Aries 🔥 + Alexander Cáncer 🌙</h3>
      <p>Fuego y agua. Carácter y corazón. Una mezcla peligrosa, tierna, intensa y difícil de explicar... pero hermosa.</p>
      ${rewardStatsMarkup()}
      <div class="compat-shell"><span class="compat-fill" id="compatFill"></span></div>
      <p class="message-box">Compatibilidad calculada: <strong>96%</strong></p>
    </div>

    <div class="zodiac-cards">
      <button class="zodiac-card fire" type="button">
        <span>Reina Aries 🔥</span>
        <ul>
          <li>Intensidad: 100</li>
          <li>Carácter: 98</li>
          <li>Ternura secreta: 87</li>
          <li>Poder sobre Alexander: infinito</li>
        </ul>
        <p>Reina no entra a una historia para pasar desapercibida. Entra como fuego: se nota, se siente y cambia la temperatura.</p>
      </button>
      <button class="zodiac-card moon" type="button">
        <span>Alexander Cáncer 🌙</span>
        <ul>
          <li>Romanticismo: 100</li>
          <li>Sensibilidad: 95</li>
          <li>Protección: 99</li>
          <li>Resistencia ante Reina: 0</li>
        </ul>
        <p>Alexander siente profundo, cuida demasiado y a veces piensa más de la cuenta. Pero con Reina, hasta su silencio tiene corazón.</p>
      </button>
    </div>

    <div class="glass-card balance-card">
      <span class="mission-signature">Medidor Fuego/Luna</span>
      <div class="balance-scale">
        <span>Demasiada luna</span>
        <strong id="balanceValue">50</strong>
        <span>Demasiado fuego</span>
      </div>
      <div class="balance-track"><span id="balanceNeedle"></span></div>
      <p class="message-box exact-phrase" id="balanceMessage">Equilibrio encontrado: juntos somos la temperatura exacta donde el amor no se quema ni se enfría. ❤️</p>
      <div class="action-row">
        <button class="btn btn-ghost" id="moreMoon" type="button">+ Luna</button>
        <button class="btn btn-secondary" id="balanceReset" type="button">Equilibrar</button>
        <button class="btn btn-ghost" id="moreFire" type="button">+ Fuego</button>
      </div>
    </div>

    <div class="glass-card analysis-card">
      <span class="mission-signature">Diagnóstico romántico</span>
      <button class="btn btn-secondary" id="analyzeCompat" type="button">Analizar compatibilidad</button>
      <div class="message-box" id="analysisOutput">Esperando análisis de fuego, luna y drama romántico.</div>
      <div id="ariesCompleteSlot"></div>
    </div>

    <div class="teaching-grid">
      <article class="glass-card">
        <h3>Reina enseña a Alex</h3>
        <ul>
          <li>A atreverse más.</li>
          <li>A no quedarse tanto pensando.</li>
          <li>A sentir el fuego sin miedo.</li>
          <li>A reaccionar con vida.</li>
        </ul>
      </article>
      <article class="glass-card">
        <h3>Alex enseña a Reina</h3>
        <ul>
          <li>A bajar la guardia.</li>
          <li>A descansar en alguien.</li>
          <li>A no quemarse sola.</li>
          <li>A sentir calma sin perder fuerza.</li>
        </ul>
      </article>
    </div>
    <p class="message-box final-zodiac-line">Ella lo enciende. Él la calma. Y en medio aparece algo que no se explica fácil.</p>
  `;

  const slot = document.querySelector("#ariesCompleteSlot");
  slot.appendChild(completeButton(2, isCompleted(2)));

  const updateBalance = (shouldAward = false) => {
    document.querySelector("#balanceValue").textContent = balance;
    document.querySelector("#balanceNeedle").style.left = `${balance}%`;
    const message = document.querySelector("#balanceMessage");
    message.classList.toggle("exact-phrase", balance >= 45 && balance <= 55);
    if (balance < 45) {
      message.textContent = "Mucha luna: el amor calma, pero puede enfriarse.";
    } else if (balance > 55) {
      message.textContent = "Mucho fuego: el amor arde, pero puede quemar.";
    } else {
      message.textContent = "Equilibrio encontrado: juntos somos la temperatura exacta donde el amor no se quema ni se enfría. ❤️";
      if (shouldAward) {
        awardLevelBadge("fireMoonBalance", "Fuego y Luna en equilibrio 🌙🔥", 25);
        slot.innerHTML = "";
        slot.appendChild(completeButton(2, true));
      }
    }
  };

  document.querySelector("#moreMoon").addEventListener("click", () => {
    balance = Math.max(0, balance - 15);
    updateBalance(true);
  });
  document.querySelector("#moreFire").addEventListener("click", () => {
    balance = Math.min(100, balance + 15);
    updateBalance(true);
  });
  document.querySelector("#balanceReset").addEventListener("click", () => {
    balance = 50;
    updateBalance(true);
    burst(["🔥", "🌙", "❤"]);
  });

  document.querySelector("#analyzeCompat").addEventListener("click", () => {
    if (analysisRunning) return;
    analysisRunning = true;
    const output = document.querySelector("#analysisOutput");
    const steps = [
      "Analizando fuego de Aries…",
      "Analizando luna de Cáncer…",
      "Calculando drama romántico…",
      "Buscando temperatura exacta…"
    ];
    let index = 0;
    output.textContent = steps[index];
    const timer = setInterval(() => {
      index += 1;
      if (index < steps.length) {
        output.textContent = steps[index];
        return;
      }
      clearInterval(timer);
      output.innerHTML = `
        <strong>Compatibilidad: 96%</strong><br>
        Riesgo: discusiones con intensidad.<br>
        Recompensa: reconciliaciones con ternura.<br>
        Diagnóstico final: caos bonito con potencial de historia grande. ❤️
      `;
      awardLevelBadge("fireMoonBalance", "Fuego y Luna en equilibrio 🌙🔥", 25);
      slot.innerHTML = "";
      slot.appendChild(completeButton(2, true));
      analysisRunning = false;
      burst(["🔥", "🌙", "✨"]);
    }, 620);
  });

  requestAnimationFrame(() => {
    document.querySelector("#compatFill").style.width = "96%";
    updateBalance(false);
  });
}

function renderLoveWheel() {
  const prizes = [
    { category: "❤️ Premio romántico", rarity: "Común", text: "Premio: un mensaje bonito de Alex." },
    { category: "❤️ Premio romántico", rarity: "Raro", text: "Premio: un abrazo largo cuando se vean." },
    { category: "🔥 Reto coqueto elegante", rarity: "Especial", text: "Reto: mandale a Alex un emoji que describa cómo te hizo sentir esta app." },
    { category: "😂 Reto divertido", rarity: "Común", text: "Reto: sacale captura a tu parte favorita y mandásela a Alex." },
    { category: "🌙 Confesión de Alex", rarity: "Raro", text: "Confesión: Alex se hace el tranquilo, pero vos le movés el corazón más de lo que admite." },
    { category: "👑 Privilegio de Reina", rarity: "Épico", text: "Privilegio: Reina puede elegir el próximo tema de conversación." },
    { category: "✨ Sorpresa del destino", rarity: "Legendario", text: "Sorpresa: el número 19 vuelve a aparecer como pista de ustedes." },
    { category: "❤️ Premio romántico", rarity: "Épico", text: "Premio: una cita sorpresa planeada por Alex." },
    { category: "👑 Privilegio de Reina", rarity: "Legendario", text: "Privilegio: Reina puede reclamar un abrazo largo sin límite de tiempo." },
    { category: "🌙 Confesión de Alex", rarity: "Especial", text: "Confesión: a Alex le gusta tu fuego, pero también esa ternura que escondés." },
    { category: "🔥 Reto coqueto elegante", rarity: "Raro", text: "Reto: preguntale a Alex algo que nunca le preguntaste." },
    { category: "😂 Reto divertido", rarity: "Especial", text: "Reto: mandale un audio diciendo 'nivel completado'." },
    { category: "❤️ Premio romántico", rarity: "Especial", text: "Premio: un mensaje de buenas noches especial." },
    { category: "✨ Sorpresa del destino", rarity: "Épico", text: `Sorpresa: desbloqueaste una frase secreta: ${CENTRAL_PHRASE}` },
    { category: "👑 Privilegio de Reina", rarity: "Raro", text: "Privilegio: Reina tiene derecho a pedir un mimo extra." }
  ];
  let rewards = loadLevelRewards();
  let spins = rewards.wheelSpins || 0;

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro love-wheel-level">
      <span class="mission-signature">Ruleta rosa del amor</span>
      <h3>Ruleta del amor</h3>
      <p>Girá la ruleta y descubrí qué le debe el corazón de Alexander a Reina.</p>
      ${rewardStatsMarkup()}
      <div class="wheel-stage">
        <div class="wheel-pointer"></div>
        <div class="wheel" id="loveWheel"><span>GIRAR</span></div>
      </div>
      <div class="result-box wheel-result" id="wheelResult">La ruleta espera a Reina.</div>
      <div class="action-row">
        <button class="btn btn-secondary" id="spinWheel">Girar ruleta</button>
        <button class="btn btn-ghost" id="showInventory" type="button">Ver premios ganados</button>
        <button class="btn btn-ghost" id="clearInventory" type="button">Limpiar premios</button>
        <span id="wheelCompleteSlot"></span>
      </div>
    </div>
    <div class="glass-card inventory-card" id="inventoryCard">
      <span class="mission-signature">Inventario</span>
      <h3>Premios ganados por Reina</h3>
      <div class="inventory-list" id="inventoryList"></div>
    </div>
  `;

  const slot = document.querySelector("#wheelCompleteSlot");
  slot.appendChild(completeButton(3, spins >= 3 || isCompleted(3)));

  const renderInventory = () => {
    rewards = loadLevelRewards();
    const list = document.querySelector("#inventoryList");
    if (!rewards.wheelInventory.length) {
      list.innerHTML = `<p class="message-box">Todavía no hay premios guardados. Reina tiene que girar la ruleta.</p>`;
      return;
    }
    list.innerHTML = rewards.wheelInventory.map(item => `
      <article class="inventory-item rarity-${normalizeText(item.rarity)}">
        <span>${item.category}</span>
        <strong>${item.rarity}</strong>
        <p>${item.text}</p>
      </article>
    `).join("");
  };

  document.querySelector("#spinWheel").addEventListener("click", () => {
    spins += 1;
    const prize = randomItem(prizes);
    rewards = loadLevelRewards();
    rewards.wheelSpins = spins;
    rewards.wheelInventory = [prize, ...rewards.wheelInventory].slice(0, 10);
    saveLevelRewards(rewards);

    document.querySelector("#loveWheel").style.transform = `rotate(${spins * 540 + Math.floor(Math.random() * 180)}deg)`;
    document.querySelector("#wheelResult").innerHTML = `
      <span>${prize.category}</span>
      <strong>${prize.rarity}</strong>
      <p>${prize.text}</p>
    `;
    renderInventory();
    burst(["❤", "✨", "👑"]);
    if (spins >= 3) {
      document.querySelector("#wheelResult").insertAdjacentHTML("beforeend", `<p class="wheel-master">Ruleta dominada por Reina 👑</p>`);
      awardLevelBadge("wheelQueen", "Ruleta dominada por Reina 👑", 25);
      slot.innerHTML = "";
      slot.appendChild(completeButton(3, true));
    }
  });

  document.querySelector("#showInventory").addEventListener("click", () => {
    document.querySelector("#inventoryCard").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.querySelector("#clearInventory").addEventListener("click", () => {
    rewards = loadLevelRewards();
    rewards.wheelInventory = [];
    saveLevelRewards(rewards);
    renderInventory();
    showToast("Premios de la ruleta limpiados. El progreso sigue intacto.");
  });

  renderInventory();
}

function renderTemperature() {
  const zones = [
    {
      id: "very-cold",
      min: 0,
      max: 20,
      state: "Muy frío 🌙",
      messages: [
        "Mucha luna, mi Reina… aquí el amor se enfría un poquito. 🌙",
        "Demasiada distancia emocional. Alex necesita acercarse un poco más.",
        "Frío detectado: falta una sonrisa de Reina para subir el calor.",
        "Modo hielo activado… esto necesita un abrazo urgente.",
        "Aquí hay calma, pero falta fuego."
      ],
      final: "Casi, mi Reina… pero ahí hay demasiada luna. El amor también necesita calorcito. Intentá otra vez. 🌙"
    },
    {
      id: "fresh",
      min: 21,
      max: 39,
      state: "Falta calorcito",
      messages: [
        "Va mejorando… ya se siente una chispita.",
        "Todavía falta calorcito, pero la luna ya empezó a mirar al fuego.",
        "Alex está intentando no ponerse intenso tan rápido.",
        "La temperatura sube lento, como conversación bonita.",
        "Un poquito más y esto empieza a sentirse peligroso."
      ],
      final: "Está cerca, pero todavía falta ese fuego tuyo que despierta a Alex. Probá otra vez. 🔥"
    },
    {
      id: "exact",
      min: 40,
      max: 60,
      state: "Temperatura exacta ❤️",
      messages: [
        "Ahí está… ni demasiado fuego, ni demasiada luna.",
        "Temperatura exacta encontrada: aquí el amor respira bonito.",
        "Reina pone el fuego. Alex pone la calma. Esto empieza a equilibrarse.",
        `${CENTRAL_PHRASE} ❤️`,
        "Este es el punto: sentir sin quemarse, cuidar sin enfriarse.",
        "Fuego suficiente para sentir. Calma suficiente para quedarse."
      ],
      final: `<strong>Temperatura exacta encontrada.</strong><br>${CENTRAL_PHRASE} ❤️`
    },
    {
      id: "hot",
      min: 61,
      max: 80,
      state: "Mucho fuego 🔥",
      messages: [
        "Mucho fuego, Reina… Alex ya empezó a perder la calma. 🔥",
        "La intensidad subió. Todavía es bonito, pero cuidado con quemar el sistema.",
        "Aries tomó el control del termómetro.",
        "AlexGPT recomienda respirar antes de que el corazón se acelere demasiado.",
        "Aquí ya hay química, pero falta un poquito de luna."
      ],
      final: "Hay fuego, hay química, hay peligro… pero falta un poquito de calma para que no se queme. Intentá otra vez. 🔥"
    },
    {
      id: "too-hot",
      min: 81,
      max: 100,
      state: "Peligro de incendio emocional 🔥",
      messages: [
        "Peligro: Reina subió demasiado la temperatura. Alex no responde por daños emocionales. 😅",
        "Demasiado fuego, amor… aquí el amor se puede quemar un poquito.",
        "Sistema sobrecalentado: se recomienda abrazo, calma y mirada bonita.",
        "Modo Aries extremo activado. Alex está buscando agua emocional.",
        "Esto ya no es temperatura exacta, esto es incendio con nombre de Reina."
      ],
      final: "Reina, bajemos un poquito la intensidad… Alex todavía quiere sobrevivir a esta app. 😅"
    }
  ];
  const rounds = [
    { name: "Sonrisa", start: "El amor empieza con una sonrisa.", success: "Primera temperatura exacta: una sonrisa tuya ya mueve todo." },
    { name: "Química", start: "La química aparece cuando fuego y luna dejan de competir.", success: "Segunda temperatura exacta: ya no es casualidad, esto tiene química." },
    { name: "Equilibrio", start: "El equilibrio nace cuando ninguno intenta apagar al otro.", success: "Tercera temperatura exacta: Reina y Alex encontraron su punto bonito." }
  ];
  let temp = 0;
  let direction = 1;
  let active = false;
  let roundIndex = 0;
  let exactHits = 0;
  let lastZoneId = "";

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro temperature-card exact-temp-level">
      <span class="mission-signature">Termómetro de la temperatura exacta</span>
      <h3>Sube la temperatura</h3>
      <p>${CENTRAL_PHRASE}</p>
      ${rewardStatsMarkup()}
      <div class="round-panel">
        <span>Ronda <strong id="roundCount">1/3</strong></span>
        <strong id="roundName">Sonrisa</strong>
        <p id="roundMessage">El amor empieza con una sonrisa.</p>
      </div>
      <div class="thermo-shell live-thermo" data-zone="very-cold">
        <div class="temp-value"><span>Temperatura emocional</span><span id="tempLabel">0%</span></div>
        <div class="temperature-shell"><span class="temperature-fill" id="temperatureFill"></span><i class="temperature-target" aria-hidden="true"></i></div>
        <div class="zone-labels" aria-hidden="true"><span>0</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span></div>
      </div>
      <div class="temperature-status" id="temperatureStatus">Muy frío 🌙</div>
      <p class="message-box" id="temperatureMessage"><strong>Mensaje de temperatura:</strong><br>Mucha luna, mi Reina… aquí el amor se enfría un poquito. 🌙</p>
      <p class="message-box hidden" id="temperatureFinal"></p>
      <div class="action-row">
        <button class="btn btn-secondary" id="startTemp">Iniciar temperatura</button>
        <button class="btn btn-ghost" id="stopTemp" disabled>Detener temperatura</button>
        <button class="btn btn-ghost" id="resetTemp">Reiniciar nivel</button>
        <span id="temperatureCompleteSlot"></span>
      </div>
    </div>
  `;

  const slot = document.querySelector("#temperatureCompleteSlot");
  slot.appendChild(completeButton(4, isCompleted(4)));
  const currentZone = () => zones.find(zone => temp >= zone.min && temp <= zone.max) || zones[0];

  const updateRound = () => {
    const round = rounds[Math.min(roundIndex, rounds.length - 1)];
    document.querySelector("#roundCount").textContent = `${Math.min(roundIndex + 1, 3)}/3`;
    document.querySelector("#roundName").textContent = round.name;
    document.querySelector("#roundMessage").textContent = round.start;
  };

  const updateTemperature = (forceMessage = false) => {
    const zone = currentZone();
    document.querySelector("#tempLabel").textContent = `${temp}%`;
    document.querySelector("#temperatureFill").style.width = `${temp}%`;
    document.querySelector(".live-thermo").dataset.zone = zone.id;
    document.querySelector("#temperatureStatus").textContent = zone.state;
    if (forceMessage || zone.id !== lastZoneId) {
      const temperatureMessage = document.querySelector("#temperatureMessage");
      temperatureMessage.classList.toggle("exact-phrase", zone.id === "exact");
      temperatureMessage.innerHTML = `<strong>Mensaje de temperatura:</strong><br>${randomItem(zone.messages)}`;
      lastZoneId = zone.id;
    }
  };

  const stopTemperature = () => {
    if (!active) return;
    active = false;
    clearInterval(temperatureTimer);
    temperatureTimer = null;
    document.querySelector("#startTemp").disabled = false;
    document.querySelector("#stopTemp").disabled = true;
    const zone = currentZone();
    const final = document.querySelector("#temperatureFinal");
    final.classList.remove("hidden");
    final.classList.toggle("exact-phrase", zone.id === "exact");
    final.innerHTML = zone.final;

    if (zone.id !== "exact") {
      burst(zone.id.includes("hot") ? ["🔥", "🌙"] : ["🌙", "✨"]);
      return;
    }

    const round = rounds[roundIndex];
    exactHits += 1;
    final.innerHTML = `${zone.final}<br>${round.success}`;
    roundIndex += 1;
    burst(["❤", "🌡️", "✨"]);

    if (exactHits >= 3) {
      final.innerHTML = `<strong>Reina encontró nuestra temperatura exacta:</strong><br>fuego suficiente para sentir, calma suficiente para quedarse. ❤️`;
      awardLevelBadge("exactTemperature", "Temperatura exacta 🌡️❤️", 30);
      slot.innerHTML = "";
      slot.appendChild(completeButton(4, true));
      return;
    }

    temp = 0;
    direction = 1;
    lastZoneId = "";
    updateRound();
    updateTemperature(true);
  };

  const startTemperature = () => {
    if (active || exactHits >= 3) return;
    active = true;
    document.querySelector("#startTemp").disabled = true;
    document.querySelector("#stopTemp").disabled = false;
    document.querySelector("#temperatureFinal").classList.add("hidden");
    updateTemperature(true);
    temperatureTimer = setInterval(() => {
      temp += direction * 4;
      if (temp >= 100) {
        temp = 100;
        direction = -1;
      }
      if (temp <= 0) {
        temp = 0;
        direction = 1;
      }
      updateTemperature(false);
    }, 120);
  };

  const resetTemperature = () => {
    active = false;
    clearInterval(temperatureTimer);
    temperatureTimer = null;
    temp = 0;
    direction = 1;
    roundIndex = 0;
    exactHits = 0;
    lastZoneId = "";
    document.querySelector("#startTemp").disabled = false;
    document.querySelector("#stopTemp").disabled = true;
    document.querySelector("#temperatureFinal").classList.add("hidden");
    slot.innerHTML = "";
    slot.appendChild(completeButton(4, isCompleted(4)));
    updateRound();
    updateTemperature(true);
    showToast("Termómetro reiniciado. Reina puede buscar la temperatura exacta otra vez.");
  };

  document.querySelector("#startTemp").addEventListener("click", startTemperature);
  document.querySelector("#stopTemp").addEventListener("click", stopTemperature);
  document.querySelector("#resetTemp").addEventListener("click", resetTemperature);
  updateRound();
  updateTemperature(true);
}

function renderEscapeRoom() {
  const questions = [
    { title: "La puerta de la Luna 🌙", q: "¿Qué signo es Alex?", options: ["Aries", "Cáncer", "Leo"], answer: "Cáncer", hint: "Alex es más luna que fuego, aunque a veces se haga el fuerte.", correct: "Puerta abierta: entendiste que Alex siente más de lo que dice.", unlocked: "Alex no siempre sabe decir todo, pero contigo siente más de lo que muestra.", wrong: { Aries: "Casi, pero ese fuego es más de Reina. Alex es más luna, aunque a veces se haga el valiente. 🌙", Leo: "Leo suena poderoso, pero Alex no ruge tanto… él siente en silencio como buen Cáncer. 😅" } },
    { title: "La puerta del 19 ✨", q: "¿Qué número comparten Reina y Alex?", options: ["7", "19", "23"], answer: "19", hint: "Abril y julio dejaron la misma señal.", correct: "Puerta abierta: el destino dejó una pista pequeña, pero bonita.", unlocked: "El 19 no promete destino, pero sí dejó una coincidencia bonita.", wrong: { "7": "El 7 es bonito, pero esta historia tiene otro número escondido entre abril y julio. ✨", "23": "Ese número no abrió la puerta. El destino dejó una pista más exacta: pensá en sus cumpleaños." } },
    { title: "La puerta de la debilidad 😅", q: "¿Qué baja la autoridad de Alex?", options: ["La mirada de Reina", "El sueño", "El internet lento"], answer: "La mirada de Reina", hint: "Alex puede intentar ser firme, pero hay algo de Reina que lo desarma.", correct: "Puerta abierta: autoridad de Alex reducida al 0%.", unlocked: "Tu mirada tiene acceso especial a zonas vulnerables del corazón de Alex.", wrong: { "El sueño": "El sueño lo puede debilitar, sí… pero no tanto como una mirada tuya cuando querés convencerlo. 😅", "El internet lento": "El internet lento molesta, pero tu mirada tiene más poder que cualquier falla de señal. 📶❤️" } },
    { title: "La puerta de la temperatura 🌡️", q: "¿Cuál es la frase que representa a Reina y Alex?", options: ["El amor todo lo puede", CENTRAL_PHRASE, "El destino siempre gana"], answer: CENTRAL_PHRASE, hint: "No es demasiado fuego ni demasiada luna.", correct: "Puerta abierta: encontraste el equilibrio entre fuego y luna.", unlocked: "Fuego suficiente para sentir, calma suficiente para quedarse.", wrong: { "El amor todo lo puede": "Bonita frase, pero muy genérica para ustedes. Lo suyo tiene fuego, luna y una temperatura exacta. ❤️", "El destino siempre gana": "El destino dejó pistas, sí… pero la frase de ustedes habla de equilibrio, no de rendirse al destino." } },
    { title: "La puerta final ❤️", q: "¿Qué necesita Alex para abrir completamente su corazón?", options: ["Que Reina sonría", "Que Reina mande", "Que Reina lo entienda un poquito"], answer: "Que Reina lo entienda un poquito", hint: "Más que ganar, Alex quiere sentirse entendido.", correct: "Puerta final abierta: no saliste del corazón de Alex… encontraste un lugar dentro de él.", unlocked: "El corazón de Alex no se abre con presión; se abre con Reina siendo Reina.", wrong: { "Que Reina sonría": "Tu sonrisa abre muchas puertas, Reina… pero esta última pide algo más profundo que una sonrisa bonita. ❤️", "Que Reina mande": "Jajaja, Reina mandando abre casi todo por decreto real 👑, pero el corazón completo de Alex se abre cuando siente que lo entendés." } }
  ];
  let index = 0;
  let lives = 3;
  const phrases = [];

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro escape-level">
      <span class="mission-signature">Puertas secretas del corazón</span>
      <h3>Escape Room del corazón de Alex</h3>
      <p>Abre cinco puertas con 3 vidas, pistas y frases escondidas.</p>
      ${rewardStatsMarkup()}
      <div class="escape-hud">
        <span>Vidas: <strong id="escapeLives">❤️❤️❤️</strong></span>
        <span>Puerta: <strong id="escapeProgress">1/5</strong></span>
      </div>
      <div class="door-grid escape-doors" id="doorGrid">${questions.map((item, i) => `<div class="door-row"><span class="door" id="door${i}">🚪</span><strong>Puerta ${i + 1}</strong><small>${item.title}</small></div>`).join("")}</div>
    </div>
    <div class="glass-card escape-question-card" id="questionCard"></div>
    <div class="glass-card phrase-vault">
      <span class="mission-signature">Frases desbloqueadas</span>
      <div id="phraseList"><p class="message-box">Las frases aparecen al abrir puertas.</p></div>
    </div>
    <div id="escapeCompleteSlot"></div>
  `;

  const slot = document.querySelector("#escapeCompleteSlot");
  slot.appendChild(completeButton(5, isCompleted(5)));

  const updateHud = () => {
    document.querySelector("#escapeLives").textContent = "❤️".repeat(lives) || "0";
    document.querySelector("#escapeProgress").textContent = `${Math.min(index + 1, 5)}/5`;
  };

  const renderPhrases = () => {
    document.querySelector("#phraseList").innerHTML = phrases.length
      ? phrases.map(phrase => `<p class="message-box unlocked-phrase">${phrase}</p>`).join("")
      : `<p class="message-box">Las frases aparecen al abrir puertas.</p>`;
  };

  const restartEscape = () => {
    index = 0;
    lives = 3;
    phrases.length = 0;
    document.querySelectorAll(".door").forEach(door => {
      door.classList.remove("open");
      door.textContent = "🚪";
    });
    slot.innerHTML = "";
    slot.appendChild(completeButton(5, isCompleted(5)));
    updateHud();
    renderPhrases();
    renderQuestion();
  };

  const loseEscape = () => {
    const card = document.querySelector("#questionCard");
    card.innerHTML = `
      <h3>El corazón de Alex se puso dramático.</h3>
      <p class="message-box">Intentá otra vez. 😅</p>
      <button class="btn btn-secondary" id="restartEscape" type="button">Reiniciar Escape Room</button>
    `;
    document.querySelector("#restartEscape").addEventListener("click", restartEscape);
  };

  const renderQuestion = () => {
    const card = document.querySelector("#questionCard");
    updateHud();
    if (index >= questions.length) {
      card.innerHTML = `
        <h3>Escape Room completado.</h3>
        <p class="message-box exact-phrase">Reina encontró una parte secreta del corazón de Alex.</p>
      `;
      awardLevelBadge("heartGuardian", "Guardiana del corazón de Alex 🔐❤️", 40);
      slot.innerHTML = "";
      slot.appendChild(completeButton(5, true));
      burst(["❤", "🚪", "✨"]);
      return;
    }

    const item = questions[index];
    card.innerHTML = `
      <span class="mission-signature">${item.title}</span>
      <h3>${item.q}</h3>
      <div class="escape-options">
        ${item.options.map(option => `<button class="btn btn-ghost" data-answer="${option}">${option}</button>`).join("")}
      </div>
      <button class="btn btn-secondary btn-small" id="showHint" type="button">Pista</button>
      <p class="message-box hidden" id="escapeHint">${item.hint}</p>
      <p class="message-box hidden" id="escapeFeedback"></p>
    `;

    document.querySelector("#showHint").addEventListener("click", () => {
      document.querySelector("#escapeHint").classList.remove("hidden");
    });

    card.querySelectorAll("[data-answer]").forEach(button => {
      button.addEventListener("click", () => {
        const feedback = document.querySelector("#escapeFeedback");
        feedback.classList.remove("hidden");
        if (button.dataset.answer === item.answer) {
          feedback.textContent = item.correct;
          phrases.push(item.unlocked);
          renderPhrases();
          document.querySelector(`#door${index}`).classList.add("open");
          document.querySelector(`#door${index}`).textContent = "❤";
          index += 1;
          updateHud();
          setTimeout(renderQuestion, 520);
        } else {
          lives -= 1;
          updateHud();
          feedback.innerHTML = `<strong>Vida perdida: ❤️</strong><br>${item.wrong[button.dataset.answer] || "Esa respuesta no abre esta puerta, mi Reina."}`;
          button.disabled = true;
          if (lives <= 0) {
            setTimeout(loseEscape, 620);
          }
        }
      });
    });
  };

  renderQuestion();
}

function renderCatchHearts() {
  let score = 0;
  let time = 20;
  const items = [
    { icon: "❤", points: 10 },
    { icon: "🌙", points: 15 },
    { icon: "🔥", points: 20 },
    { icon: "✨", points: 5 }
  ];

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro">
      <span class="mission-signature">Señales en movimiento</span>
      <div class="game-hud">
        <span>Tiempo: <strong id="catchTime">20</strong>s</span>
        <span>Puntaje: <strong id="catchScore">0</strong></span>
      </div>
      <div class="game-area" id="gameArea"></div>
      <p class="message-box" id="catchMessage">Toca las señales que aparezcan. Objetivo: 100 puntos.</p>
      <div class="action-row">
        <button class="btn btn-secondary" id="startCatch">Iniciar juego</button>
        <span id="catchCompleteSlot"></span>
      </div>
    </div>
  `;

  const slot = document.querySelector("#catchCompleteSlot");
  slot.appendChild(completeButton(6, isCompleted(6)));

  document.querySelector("#startCatch").addEventListener("click", () => {
    stopCatchGame();
    score = 0;
    time = 20;
    updateCatchHud(score, time);
    document.querySelector("#gameArea").innerHTML = "";
    document.querySelector("#catchMessage").textContent = "Atrapa corazones, lunas, fuego y estrellas.";
    document.querySelector("#startCatch").textContent = "Intentar otra vez";

    catchSpawner = setInterval(() => spawnCatchItem(items, points => {
      score += points;
      updateCatchHud(score, time);
      if (score >= 100) {
        winCatchGame(slot);
      }
    }), 650);

    catchTimer = setInterval(() => {
      time -= 1;
      updateCatchHud(score, time);
      if (time <= 0) {
        stopCatchGame();
        if (score >= 100) {
          winCatchGame(slot);
        } else {
          document.querySelector("#catchMessage").textContent = "Casi. Reina puede intentar otra vez.";
        }
      }
    }, 1000);
  });
}

function updateCatchHud(score, time) {
  document.querySelector("#catchScore").textContent = score;
  document.querySelector("#catchTime").textContent = time;
}

function spawnCatchItem(items, onCatch) {
  const area = document.querySelector("#gameArea");
  if (!area) return;
  const item = randomItem(items);
  const el = document.createElement("button");
  el.className = "catch-item";
  el.type = "button";
  el.textContent = item.icon;
  el.style.left = `${Math.random() * 78 + 4}%`;
  el.style.top = `${Math.random() * 72 + 8}%`;
  el.addEventListener("click", () => {
    onCatch(item.points);
    el.remove();
    vibrate(12);
  });
  area.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function winCatchGame(slot) {
  stopCatchGame();
  document.querySelector("#catchMessage").textContent = "Reina atrapó suficientes señales para desbloquear una confesión. Me gusta que seas fuego, porque yo a veces soy demasiada luna. Vos me despiertas, yo te cuido. ❤";
  slot.innerHTML = "";
  slot.appendChild(completeButton(6, true));
  burst(["❤", "🌙", "🔥", "✨"]);
}

function stopCatchGame() {
  clearInterval(catchTimer);
  clearInterval(catchSpawner);
  clearInterval(temperatureTimer);
  catchTimer = null;
  catchSpawner = null;
  temperatureTimer = null;
}

function renderFutureMachine() {
  const futures = [
    "Futuro #19: Reina dice que no tiene hambre. Alexander compra comida igual. Decisión correcta.",
    "Futuro #27: Discuten por una película y terminan abrazados.",
    "Futuro #42: Viajan juntos, se pierden y encuentran una historia para contar.",
    "Futuro #88: Reina manda con carácter, Alexander negocia con ternura.",
    "Futuro #100: No todo sale perfecto, pero se siguen eligiendo.",
    "Futuro #7: Reina se enoja un poquito, Alexander intenta arreglarlo con humor y algo dulce.",
    "Futuro #33: Alexander mira a Reina y vuelve a pensar: sí, valió la pena.",
    "Futuro #55: Una casa, una risa, una discusión pequeña y un abrazo grande.",
    "Futuro #77: Reina dice 'yo tenía razón'. Alexander confirma en silencio.",
    "Futuro #99: El futuro no se apura, pero imaginarlo con Reina se siente bonito."
  ];
  let seen = 0;

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro">
      <span class="mission-signature">Oráculo del destino</span>
      <div class="treasure" aria-hidden="true">🔮</div>
      <p class="result-box" id="futureResult">La máquina está esperando una pregunta del futuro.</p>
      <div class="action-row">
        <button class="btn btn-secondary" id="seeFuture">Ver futuro</button>
        <span id="futureCompleteSlot"></span>
      </div>
    </div>
  `;

  const slot = document.querySelector("#futureCompleteSlot");
  slot.appendChild(completeButton(7, isCompleted(7)));

  document.querySelector("#seeFuture").addEventListener("click", () => {
    seen += 1;
    document.querySelector("#futureResult").textContent = "Calculando...";
    setTimeout(() => {
      document.querySelector("#futureResult").textContent = randomItem(futures);
      burst(["✨", "🌙"]);
      if (seen >= 3) {
        slot.innerHTML = "";
        slot.appendChild(completeButton(7, true));
      }
    }, 480);
  });
}

function renderMiniNosotros() {
  const cards = [
    ["Si hereda tu carácter de Aries", "Si hereda tu carácter de Aries, amor... ya me veo negociando con una mini jefa que va a decir 'no' con autoridad incluso antes de aprender a hablar. Y lo peor es que seguro me va a mirar igual que vos, y ahí voy a perder toda autoridad. 😅❤"],
    ["Si hereda mi corazón de Cáncer", "Si hereda mi corazón de Cáncer, va a ser sensible, intenso y medio dramático bonito. De esos que aman fuerte, se encariñan profundo y hacen berrinche con sentimiento. Básicamente: ternura con tormenta incluida. 🌙"],
    ["Si hereda tu mirada", "Si hereda tu mirada, estoy perdido. Porque una sola carita me va a convencer de todo. Si vos ya me haces débil con esa mirada, imaginate una mini versión tuya pidiéndome algo. ❤"],
    ["Si hereda mi forma de amarte", "Si hereda mi forma de amar, va a cuidar con todo el corazón. Tal vez sea intenso, sí, pero de esos intensos que no abandonan, que protegen, que se quedan cuando algo vale la pena. ❤"],
    ["Si hereda lo mejor de los dos", "Si hereda lo mejor de los dos, será puro amor con carácter. Un corazoncito fuerte, noble, tierno, intenso, terco y lleno de vida. Una mezcla de fuego y agua... difícil de explicar, imposible de no amar. ❤🔥🌙"]
  ];
  const roulette = [
    "Heredó tu carácter de Aries y mi paciencia de Cáncer. Resultado: yo perdiendo discusiones desde el día uno. 😅",
    "Heredó tu mirada y mi romanticismo. Resultado: manipulación emocional nivel ternura máxima. ❤",
    "Heredó tu fuego y mi sensibilidad. Resultado: una personita intensa, dulce y peligrosamente adorable. 🔥🌙",
    "Heredó tu belleza y mi corazón. Resultado: oficialmente voy a ser el papá más débil del mundo.",
    "Heredó el número 19 de los dos. Resultado: destino haciendo de las suyas otra vez. ✨"
  ];
  const opened = new Set();
  let spun = false;

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro">
      <span class="mission-signature">Ternura del futuro</span>
      <h3>Si algún día la vida nos regala mini nosotros...</h3>
      <p>Reina Morales Mendiola, Aries nacida el 19 de abril. Alexander Ortiz, Cáncer nacido el 19 de julio. Fuego y agua. Carácter y corazón. Una mezcla peligrosa, tierna y probablemente muy difícil de criar... pero hermosa. ❤</p>
    </div>
    <div class="mini-grid">
      ${cards.map((card, index) => `<article class="flip-card" data-mini-card="${index}"><h3>${card[0]}</h3><p>${card[1]}</p></article>`).join("")}
    </div>
    <div class="glass-card mission-intro">
      <h3>¿Qué heredaría nuestro bebé?</h3>
      <div class="wheel" id="miniWheel"></div>
      <p class="result-box" id="miniResult">La ruleta de mini nosotros espera.</p>
      <div class="action-row">
        <button class="btn btn-secondary" id="spinMini">Girar ruleta de mini nosotros</button>
        <span id="miniCompleteSlot"></span>
      </div>
    </div>
  `;

  const slot = document.querySelector("#miniCompleteSlot");
  slot.appendChild(completeButton(8, isCompleted(8)));
  const checkReady = () => {
    if (opened.size >= 3 && spun) {
      slot.innerHTML = "";
      slot.appendChild(completeButton(8, true));
    }
  };

  nodes.levelContent.querySelectorAll("[data-mini-card]").forEach(card => {
    card.addEventListener("click", () => {
      card.classList.toggle("is-open");
      if (card.classList.contains("is-open")) opened.add(card.dataset.miniCard);
      checkReady();
    });
  });

  document.querySelector("#spinMini").addEventListener("click", () => {
    spun = true;
    document.querySelector("#miniWheel").style.transform = `rotate(${540 + Math.floor(Math.random() * 270)}deg)`;
    document.querySelector("#miniResult").textContent = randomItem(roulette);
    burst(["❤", "🔥", "🌙"]);
    checkReady();
  });
}

const alexOpenings = [
  "Reina, te respondo como Alex lo haría...",
  "Mi Reina, esa pregunta tiene peligro emocional...",
  "A ver, consultando el corazón de Alex...",
  "Modo Cáncer activado...",
  "Respuesta con fuego, luna y un poco de drama bonito...",
  "Te diría esto sin hacerme tanto el profundo...",
  "Si Alex pudiera responderte ahora, probablemente diría...",
  "Pregunta registrada en zona sensible del corazón...",
  "Reina, esto merece una respuesta bonita...",
  "Voy a responderte con calma, amor...",
  "Sistema emocional de Alex cargando...",
  "Eso sonó a pregunta de Reina poniendo a prueba a AlexGPT...",
  "Mi Reina, esa duda no pasa desapercibida...",
  "Respuesta honesta, sin vueltas...",
  "Te contesto con el corazón en modo luna...",
  "Fuego de Aries detectado, calma de Cáncer activada...",
  "AlexGPT acaba de ponerse serio un segundo...",
  "Esa pregunta tocó una fibra bonita...",
  "Reina, vení, esta respuesta es para vos...",
  "Voy a decirlo suave, pero claro...",
  "El corazón de Alexander acaba de levantar la mano...",
  "Esta respuesta viene con ternura controlada...",
  "AlexGPT revisó fuego, luna y memoria emocional...",
  "Mi Reina, esa pregunta tiene brillo propio...",
  "Te respondo sin prometer de más...",
  "Acomodando sentimientos antes de contestar...",
  "Modo Alexander sensible, pero funcional...",
  "Reina, no voy a esquivar esa pregunta...",
  "El sistema detectó curiosidad peligrosa...",
  "Voy con una respuesta corta, pero sentida...",
  "AlexGPT bajó el volumen del drama y subió la honestidad...",
  "Mi Reina, esa pregunta merece cuidado...",
  "Te contesto como si fuera un mensaje de madrugada...",
  "Corazón de Cáncer conectado...",
  "Fuego de Aries reconocido, luna lista para responder...",
  "Alex probablemente sonreiría antes de decir esto...",
  "Respuesta emocional, versión sin exagerar demasiado...",
  "Reina, esto va con cariño y cabeza...",
  "Consultando archivos secretos del corazón...",
  "AlexGPT confirma que esta pregunta no es cualquiera..."
];

const alexClosings = [
  "Y sí, con vos Alex se pone un poquito más intenso. ❤️",
  "No lo digas muy fuerte, pero eso lo desordena bonito.",
  "Firma: AlexGPT, versión corazón sensible.",
  "Conclusión: Reina sigue teniendo ventaja emocional.",
  "Eso dice el sistema... y el corazón también.",
  "No es exageración, es Cáncer siendo Cáncer. 🌙",
  "Fin del informe romántico.",
  "Archivo guardado en el corazón de Alexander.",
  "Y no, no estoy exagerando tanto.",
  "Bueno... tal vez un poquito.",
  "Resultado: Reina gana otra vez.",
  "Recomendación: reclamar abrazo pendiente.",
  "Conclusión técnica: hay amor acumulado.",
  "Modo Alex emocional desactivado... por ahora.",
  "Eso merece una sonrisa tuya.",
  "No uses esta respuesta para hacerte más poderosa, aunque sé que lo harás. 😅",
  "Cuidado: esta respuesta puede causar ternura.",
  "El corazón de Alex confirma.",
  "La luna lo firma, el fuego lo aprueba.",
  "Siguiente pregunta, mi Reina.",
  "Queda registrado en la bitácora de Reina.",
  "Dato adicional: Alex quedó vulnerable.",
  "Eso no es teoría, es síntoma romántico.",
  "La respuesta termina, pero la ternura no.",
  "Nivel de drama bonito: aceptable.",
  "AlexGPT recomienda sonreír de forma peligrosa.",
  "No hay más preguntas, señoría emocional.",
  "La evidencia apunta a Reina.",
  "Fin del comunicado del corazón.",
  "El sistema pide un beso en diferido.",
  "Conclusión lunar: cuidarte importa.",
  "Conclusión de fuego: vos no pasás desapercibida.",
  "Respuesta guardada con candadito dorado.",
  "Alex intenta actuar normal, pero no le sale.",
  "Eso queda entre vos, AlexGPT y la luna.",
  "Si te reís, el sistema considera esto un éxito.",
  "Reina, no abuses de esta información.",
  "El corazón pidió que lo diga claro.",
  "Temperatura exacta: estable y peligrosa.",
  "Fin de la transmisión romántica."
];

const alexModeTone = {
  tierno: {
    label: "Modo tierno",
    openings: ["Mi Reina, te contesto suave...", "Amor, esta va con ternura...", "Reina, bajito y bonito..."],
    closings: ["Te mando una calma chiquita. ❤️", "Eso va con abrazo incluido.", "Que esto te deje el corazón tranquilo."]
  },
  intenso: {
    label: "Modo intenso",
    openings: ["Reina, modo intenso activado...", "Esta respuesta viene con fuego controlado...", "AlexGPT se puso peligroso emocionalmente..."],
    closings: ["Vos sabés que con vos Alex no es tan neutral. 🔥", "Nivel emocional alto, pero elegante.", "Fin del incendio bonito."]
  },
  gracioso: {
    label: "Modo gracioso",
    openings: ["Reporte oficial con drama administrado...", "AlexGPT intenta responder sin perder dignidad...", "A ver, que el sistema no se ponga nervioso..."],
    closings: ["Resultado: Alex pierde autoridad otra vez. 😅", "No se aceptan reclamos, solo abrazos.", "Sistema estable, Alex no tanto."]
  },
  profundo: {
    label: "Modo profundo",
    openings: ["Reina, esta respuesta merece calma...", "Te contesto desde una parte más seria...", "Voy a decirlo con cuidado..."],
    closings: ["Lo importante es cuidar lo que se siente.", "La ternura también necesita responsabilidad.", "Eso se responde mejor con hechos y tiempo."]
  }
};

function makeCategory(id, keys, bodies, options = {}) {
  return { id, keys: keys.map(normalizeText), bodies, ...options };
}

const alexCategories = [
  makeCategory("engano_desconfianza", ["engana", "engaña", "me engaña", "me engana", "infiel", "otra", "traiciona", "traición", "traicion", "me miente", "miente", "mentiroso", "me oculta", "oculta algo", "habla con otra", "tiene otra", "esta con otra", "está con otra", "quiere a otra", "desconfio", "desconfío", "desconfianza", "confiar", "puedo confiar"], [
    "No, mi pingüina. Alex no quiere engañarte ni jugar con tu corazón. Para él vos sos su mundo, su amor eterno, su Reina y la mujer que quiere cuidar de verdad. ❤️",
    "Mi pingüina, Alex no quiere fallarte ni hacerte sentir reemplazable. Si algo te inquieta, hablalo con él de frente, pero no cargues sola con esa duda.",
    "Alex no quiere una historia donde te duela el corazón por traición. Él quiere cuidarte, respetarte y proteger esa temperatura exacta donde el amor no se quema ni se enfría.",
    "Para Alex, vos no sos una opción más. Sos su pingüina, su Reina, su mundo y la persona que le inspira futuro.",
    "Alex quiere construir confianza contigo, no romperla. Si una duda aparece, lo mejor es hablar claro, porque vos merecés tranquilidad y amor real."
  ], { delicate: true }),
  makeCategory("apodos_pinguinos", ["pinguina", "pingüina", "pinguino", "pingüino", "apodo", "mi pinguina", "mi pingüina", "mi pinguino", "mi pingüino"], [
    "Pingüina y pingüino ya suena a historia de ustedes: ternura, complicidad y dos corazones que se buscan incluso cuando hace frío. ❤️",
    "Para Alex, decirte mi pingüina es una forma bonita de decir: sos mi mundo, sos mi amor eterno y quiero cuidarte.",
    "Alex es tu pingüino: sensible, romántico, algo dramático y feliz de pertenecer a esa complicidad contigo.",
    "Mi pingüina no es solo un apodo, es una forma pequeña de decir mucho.",
    "Alex y Reina como pingüino y pingüina tienen algo bonito: se eligen, se cuidan y hacen hogar incluso en el frío."
  ]),
  makeCategory("aniversario_8_enero", ["aniversario", "8 de enero", "ocho de enero", "dia 8", "día 8", "novios", "novia", "me pediste", "me pidió", "me pidio", "ser tu novia", "fecha especial"], [
    "El 8 de enero es el día en que Alex te pidió ser su novia. Ese número 8 quedó como el inicio oficial de ustedes. ❤️",
    "Su aniversario es el 8 de enero: el día donde Reina y Alex empezaron a caminar como novios.",
    "El 19 habla del destino de sus nacimientos; el 8 de enero habla de la decisión de elegirse.",
    "Para Alex, el 8 de enero no es una fecha más. Es el día en que su pingüina se volvió oficialmente su novia.",
    "El 8 de enero Alex dio un paso importante: pedirte que seas su novia y empezar una historia más seria contigo."
  ]),
  makeCategory("casa_hogar_nuevo", ["casa", "hogar", "vivir juntos", "vivamos juntos", "nuestra casa", "donde viviriamos"], [
    "A Alex le encanta imaginar una casa contigo, mi pingüina. No como fantasía vacía, sino como un sueño que le nace cuando piensa en vos.",
    "Para Alex, una casa contigo sería uno de esos sueños que se construyen paso a paso, con amor y con verdad.",
    "Alex quiere imaginar hogar contigo porque vos sos su mundo y su amor eterno.",
    "Una casa con vos sería el lugar donde Alex quisiera volver siempre."
  ], { achievement: "future" }),
  makeCategory("casamiento_boda_nuevo", ["casamiento", "casarnos", "casar", "boda", "matrimonio", "esposa", "esposo", "anillo", "pedida", "me casarias", "te casarias"], [
    "Alex sí quiere imaginar casarse contigo, mi pingüina. Le encanta la idea, pero la mira con respeto porque sabe que es algo grande.",
    "Casarse contigo sería un sueño para Alex si la vida los lleva a ese momento con amor, madurez y verdad.",
    "Para Alex, verte como esposa sería mirar a su mundo y pensar: aquí quiero quedarme.",
    "Alex no habla de casamiento como juego; con vos lo siente como un sueño serio y bonito."
  ], { achievement: "future" }),
  makeCategory("familia_nueva", ["familia", "nuestra familia", "familia juntos", "papas", "padres", "mama y papa", "mamá y papá"], [
    "A Alex le encanta imaginar una familia contigo. Lo siente como un sueño bonito, serio y lleno de responsabilidad.",
    "Una familia con vos sería algo que Alex querría cuidar con todo el corazón.",
    "Para Alex, formar familia contigo sería construir hogar con su mundo, su Reina y su amor eterno.",
    "Alex sueña con una familia donde Reina sea fuego, él sea luna y el amor sea el refugio."
  ], { achievement: "future" }),
  makeCategory("bebes_hijos_nuevo", ["hijos", "bebe", "bebé", "bebes", "bebés", "mini nosotros", "embarazada", "hijo", "hija", "niño", "niña", "nuestro bebe", "nombre tendria"], [
    "A Alex le encanta imaginar un bebé contigo, mi pingüina. No como presión, sino como un sueño bonito que le toca el corazón.",
    "Un mini ustedes sería para Alex una de esas ideas que dan ternura, ilusión y ganas de cuidar mejor el futuro.",
    "Alex sí sueña con un mini nosotros contigo, porque vos sos su mundo y su amor eterno.",
    "Imaginar un bebé contigo le despierta a Alex algo muy tierno: ganas de cuidar, construir y amar mejor."
  ], { achievement: "future" }),
  makeCategory("amor_nuevo", ["me ama", "me amas", "me quiere", "me quieres", "ama", "quiere", "amor", "me adora", "me queres", "me querés"], [
    "Alex te ama, mi pingüina. Para él sos su mundo, su amor eterno y la persona que le mueve el corazón. ❤️",
    "No sos cualquier amor para Alex. Sos su Reina, su pingüina y su historia más bonita.",
    "Alex te quiere con ternura, intensidad y ganas de futuro.",
    "Para Alex, amarte no es una frase: es una forma de mirarte como su mundo."
  ]),
  makeCategory("futuro_nuevo", ["futuro", "mañana", "manana", "planes", "imagina conmigo", "como seria nuestro futuro", "nuestro futuro"], [
    "Alex sí imagina futuro contigo, mi pingüina. No por presión, sino porque le nace pensar en una vida bonita a tu lado.",
    "Para Alex, el futuro contigo suena a sueño: casa, familia, amor, desafíos y dos pingüinos eligiéndose.",
    "Alex quiere un futuro donde tu fuego siga vivo y su luna aprenda a cuidarte sin apagarte.",
    "Reina, para Alex pensar en futuro contigo es pensar en su mundo y en su amor eterno."
  ], { achievement: "future" }),
  makeCategory("amor", ["me ama", "me amas", "me quiere", "me quieres", "ama", "quiere", "amor", "me adora", "me queres", "me querés"], [
    "Alex te quiere bonito, no como frase de costumbre, sino como algo que le nace cuando piensa en vos.",
    "Sí, Alex te ama. A veces no sabe ordenar todo lo que siente, pero lo siente.",
    "Alex puede hacerse el tranquilo, pero cuando se trata de vos, el corazón lo delata.",
    "No sos una persona más para él. Sos de esas que le cambian el ritmo al día.",
    "Alex te quiere con calma y con intensidad. Raro, sí, pero muy suyo.",
    "Si hizo esta app para vos, algo queda claro: ocupás un lugar muy especial.",
    "Te quiere en modo Cáncer: profundo, protector y a veces dramático bonito.",
    "No siempre lo dice perfecto, pero su intención va en serio.",
    "Alex te ama de esa forma que no busca hacer ruido, pero sí quedarse.",
    "La respuesta corta es sí. La larga sería una carta entera."
  ]),
  makeCategory("extranar", ["me extraña", "me extranas", "extrañas", "extranas", "extrañar", "extranar", "me piensa", "pensás en mí", "piensas en mi"], [
    "Sí, te extraña más de lo que admite en voz alta.",
    "Te piensa en momentos simples, cuando algo le recuerda a vos sin avisar.",
    "Alex puede estar ocupado, pero eso no significa que no te tenga presente.",
    "Te extraña como Cáncer: callado por fuera, intenso por dentro.",
    "A veces no escribe todo lo que siente, pero igual lo carga en el pecho.",
    "Te piensa bonito, incluso cuando no lo dice.",
    "Hay silencios de Alex que no son distancia, son exceso de pensamiento.",
    "Te extraña con ganas de verte, molestarte y abrazarte.",
    "Si lo ves distraído, capaz anda en modo Reina.",
    "Te extraña en esa forma suave que se nota después."
  ]),
  makeCategory("confianza", ["me engaña", "engaña", "infiel", "otra", "traiciona", "me miente", "miente", "mentiroso", "me oculta", "habla con otra", "tiene otra", "desconfio", "desconfío", "desconfianza"], [
    "Reina, desde esta app no puedo comprobar la vida real ni decirte algo que no sé. Pero si algo te preocupa de verdad, hablalo con Alex de frente. Vos merecés claridad, no quedarte imaginando cosas. ❤️",
    "No puedo confirmar ni negar algo así desde una app. Una duda de ese tamaño merece una conversación real con Alex, tranquila y directa.",
    "No voy a inventarte una respuesta solo para calmarte. Si esa pregunta te nació, hablalo con Alex. El amor también necesita claridad.",
    "La confianza no se arregla con una respuesta automática. Se cuida hablando claro, con respeto y sin miedo.",
    "Si algo te inquieta, no lo guardes hasta que duela más. Preguntale a Alex directamente y mirá cómo te responde.",
    "AlexGPT no puede vigilar la vida real, pero sí puede recordarte algo: vos merecés una respuesta honesta.",
    "Cuando una duda duele, no necesita adivinanza; necesita conversación.",
    "No uses esta app para sufrir imaginando. Usala como recordatorio de que podés hablar claro.",
    "Si hay celos o sospechas, lo mejor no es callar ni explotar: es hablar.",
    "Reina, tu tranquilidad importa. Si algo te pesa, decíselo a Alex con calma."
  ], { delicate: true }),
  makeCategory("casa", ["casa", "hogar", "vivir juntos", "vivamos juntos", "nuestra casa", "donde viviriamos", "cuarto", "cocina", "sala"], [
    "Una casa con vos tendría fuego en la cocina, luna en las noches y Alex intentando no perder todas las discusiones.",
    "Alex imagina un hogar donde no todo sea perfecto, pero sí lleno de risas, calma y ganas de volver.",
    "Nuestra casa tendría algo claro: vos pondrías carácter, Alex pondría ternura y el amor pondría el desorden bonito.",
    "Hogar no es solo paredes. Para Alex, hogar sería donde pueda cuidarte y hacerte reír.",
    "En una casa con ustedes dos habría discusiones por comida, abrazos de reconciliación y una temperatura exacta.",
    "Alex probablemente querría una casa donde tu risa suene seguido.",
    "Si esa casa existe algún día, ojalá tenga tu fuego, su calma y una mesa donde siempre se pueda hablar.",
    "Una casa contigo no se imagina fría; se imagina viva.",
    "Alex intentaría ordenar, vos mandarías un poquito, y al final terminarían riéndose.",
    "El hogar sería ese lugar donde el fuego no quema y la luna no enfría."
  ], { achievement: "future" }),
  makeCategory("casamiento", ["casamiento", "casarnos", "casar", "boda", "matrimonio", "esposa", "esposo", "anillo", "pedida", "me casarias", "te casarias"], [
    "Esa pregunta pesa bonito. Alex no quiere apurar el tiempo, pero imaginarlo contigo no suena mal.",
    "Casarse no es solo una fiesta; es elegir cuidar incluso los días difíciles.",
    "Una boda con vos tendría emoción, carácter, lágrimas escondidas de Alex y una mirada que lo desarme.",
    "Si algún día Alex se arrodilla, probablemente se le trabe la voz, porque Cáncer.",
    "Matrimonio contigo suena a fuego, luna, paciencia, besos pendientes y negociaciones diplomáticas.",
    "AlexGPT no firma actas, pero registra una posibilidad: Reina de blanco sería peligrosa para la estabilidad emocional de Alex.",
    "No hay que correr hasta el altar. Pero si el camino va con amor, cada paso cuenta.",
    "Ser esposo no sería solo decir sí; sería demostrarlo cuando el día no esté bonito.",
    "Alex tendría que prepararse emocionalmente para verte como esposa.",
    "La boda no sería el final feliz; sería el inicio serio de una historia cuidada."
  ], { achievement: "future" }),
  makeCategory("familia", ["familia", "nuestra familia", "familia juntos", "papas", "padres", "mama y papa", "mamá y papá"], [
    "Una familia con vos y Alex tendría carácter, ternura, discusiones pequeñas y abrazos grandes.",
    "Alex imagina la familia como algo que no se presume, se cuida todos los días.",
    "Si algún día forman familia, seguro vos serías fuerza y Alex sería refugio.",
    "Familia no es solo tener el mismo techo; es elegirse incluso cuando el día no está fácil.",
    "Con vos, la palabra familia suena intensa, tierna y un poquito peligrosa para la autoridad de Alex.",
    "AlexGPT predice que en esa familia, Reina ordena con fuego y Alex consiente con cara de inocente.",
    "La familia bonita no nace perfecta; se construye hablando, perdonando y cuidando.",
    "Si algún día hay una familia, ojalá tenga tu risa, su paciencia y ese amor que no se enfría.",
    "Una familia con fuego y luna tendría momentos intensos, pero también mucho corazón.",
    "Alex sería de los que intenta cuidar todo, aunque a veces se ponga demasiado sensible."
  ], { achievement: "future" }),
  makeCategory("bebes", ["hijos", "bebe", "bebé", "bebes", "bebés", "mini nosotros", "embarazada", "hijo", "hija", "niño", "niña", "nuestro bebe", "nombre tendria"], [
    "Si algún día existe un mini nosotros, Alex ya sabe que estará en problemas si hereda tu mirada.",
    "Aries de mamá, Cáncer de papá: combinación intensa, tierna y peligrosamente adorable.",
    "No hay que apurar nada, pero imaginarlo contigo tiene algo que toca el corazón.",
    "Si hereda tu carácter y el corazón de Alex, será fuerte por fuera y blandito por dentro.",
    "Alex probablemente sería de esos papás que dicen no y a los dos segundos ya están consintiendo.",
    "Si sale con tu fuego y su sensibilidad, será una personita que conquista y abraza al mismo tiempo.",
    "Mini nosotros suena a caos bonito: mirada peligrosa, corazón intenso y berrinche con sentimiento.",
    "Si algún día llega, que llegue con amor, calma y una historia bien cuidada.",
    "AlexGPT predice que vos serías una mamá fuerte, intensa y con ternura secreta.",
    "Si preguntás por nombres, Alex diría que primero hay que cuidar la historia y después elegir el nombre bonito."
  ], { achievement: "future" }),
  makeCategory("reinaMama", ["como seria de mama", "yo de mama", "reina de mama", "seria buena mama", "serías buena mamá"], [
    "Serías fuego con ternura: firme cuando toca, dulce cuando el corazón se te ablanda.",
    "Serías una mamá intensa, protectora y con mirada de a mí me respetan.",
    "Tendrías carácter para guiar y corazón para cuidar.",
    "Como mamá, seguro amarías con fuerza, corregirías con carácter y consentirías más de lo que admitirías.",
    "Alex probablemente te miraría como mamá y pensaría: esta mujer nació para cuidar con fuego.",
    "Serías de esas mamás que defienden, ordenan y abrazan fuerte.",
    "Tu lado Aries pondría límites. Tu lado tierno pondría hogar.",
    "No serías una mamá perfecta, serías una mamá real, intensa y presente.",
    "Tendrías ese equilibrio raro entre autoridad y amor.",
    "AlexGPT cree que un mini nosotros te obedecería... a veces."
  ], { achievement: "future" }),
  makeCategory("alexPapa", ["alex de papa", "alexander de papa", "como serias de papa", "serias buen papa", "serías buen papá"], [
    "Alex de papá sería protector, sensible y probablemente demasiado débil ante una carita tierna.",
    "Intentaría ser firme, pero si hereda tu mirada, estaría perdido.",
    "Sería de esos papás que cuidan en silencio y lloran cuando nadie mira.",
    "Alex intentaría enseñar ternura, respeto y paciencia, aunque a veces le gane el drama Cáncer.",
    "Como papá tendría luna de sobra: cuidado, refugio y emoción profunda.",
    "Probablemente haría chistes malos para calmar momentos difíciles.",
    "Sería intenso para amar, pero también tendría que aprender a no sobreproteger.",
    "Alex como papá suena a corazón grande y autoridad negociable.",
    "Si un mini nosotros llora, Alex se desarma primero y resuelve después.",
    "Ser buen papá para Alex significaría estar, cuidar y aprender todos los días."
  ], { achievement: "future" }),
  makeCategory("belleza", ["estoy bonita", "soy bonita", "me veo", "fea", "linda", "hermosa", "vestida bonita", "mis ojos", "mi sonrisa"], [
    "Estás bonita de esa forma que no necesita permiso ni explicación.",
    "Alex probablemente diría que sí y luego intentaría actuar normal, sin éxito.",
    "Tu belleza no es solo cómo te ves; también es esa energía tuya que ocupa lugar.",
    "Si te ve bonita, se le desordena el argumento.",
    "Reina, preguntarle eso a AlexGPT es casi injusto para el sistema.",
    "Sos linda, intensa y peligrosa para la concentración de Alexander.",
    "Tu sonrisa tiene historial de hacerle perder autoridad.",
    "Tus ojos no preguntan: ordenan emocionalmente.",
    "Alex no necesita verte perfecta para verte hermosa.",
    "La respuesta oficial es sí; la emocional es mucho más larga."
  ]),
  makeCategory("quienManda", ["quien manda", "manda", "jefa", "rey", "reina", "autoridad"], [
    "Versión oficial: mandan los dos. Versión realista: Reina tiene ventaja estratégica.",
    "Alex cree en la democracia hasta que Reina mira serio.",
    "El sistema reconoce a Reina como jefa emocional con poderes moderados.",
    "Manda el amor, pero Reina administra el reglamento.",
    "Alex conserva autoridad simbólica, no operativa.",
    "Si hay discusión, Alex negocia con ternura y vos con fuego.",
    "La autoridad de Alex existe hasta que sonreís.",
    "Reina manda un poquito; Alex finge que no lo sabe.",
    "La relación necesita equilibrio, aunque el sistema sospecha favoritismo hacia Reina.",
    "Conclusión: manda quien tenga razón, o sea vos cuando querés molestar."
  ]),
  makeCategory("futuro", ["futuro", "mañana", "manana", "planes", "imagina conmigo", "como seria nuestro futuro", "nuestro futuro"], [
    "El futuro no se apura, pero imaginarlo contigo se siente bonito.",
    "Alex no quiere prometer castillos, pero sí cuidar lo que se vaya construyendo.",
    "Un futuro con vos suena a risas, carácter, calma y conversaciones necesarias.",
    "Si el futuro tiene tu risa y su forma de cuidarte, ya empieza bien.",
    "No todo sería perfecto, pero podría ser real y bonito si ambos lo cuidan.",
    "Alex imagina pasos, no carreras: verse, hablar, crecer y elegirse.",
    "El futuro con Reina no se siente frío; tiene fuego y luna.",
    "Lo bonito no es correr al mañana, es que mañana siga teniendo ganas de vos.",
    "AlexGPT recomienda imaginar sin presionar y construir sin mentir.",
    "El futuro más bonito sería uno donde el amor no se queme ni se enfríe."
  ]),
  makeCategory("tristeza", ["triste", "mal", "llorar", "cansada", "sola", "me duele", "mal dia", "ansiosa"], [
    "Reina, respirá. No tenés que poder con todo al mismo tiempo.",
    "Si estás triste, merecés calma, no presión.",
    "Alex probablemente intentaría hacerte reír primero y abrazarte después.",
    "No estás sola en esta app: Alex dejó un pedacito de cariño para vos.",
    "Hoy no necesitás ser fuerte todo el tiempo. También podés descansar.",
    "Tu tristeza no te hace menos Reina; te hace humana.",
    "Si algo duele mucho, hablalo con alguien real que pueda acompañarte de cerca.",
    "AlexGPT no arregla todo, pero puede recordarte que merecés cuidado.",
    "No te castigues por sentir. A veces el corazón solo pide pausa.",
    "Si Alex estuviera ahí, debería escuchar antes de intentar resolver."
  ], { achievement: "care", calm: true }),
  makeCategory("peleas", ["pelea", "peleamos", "discusion", "discusión", "enojada", "enojo", "molesta", "me enoje", "seria"], [
    "Si peleamos, Alex debería bajar el orgullo y subir la claridad.",
    "Tu enojo no se ignora; se escucha antes de que crezca.",
    "Una pelea no tiene que romper algo si ambos saben volver con respeto.",
    "Alex tendría que aprender a no esconderse en silencio cuando algo pesa.",
    "Si estás enojada, lo mejor es hablar cuando puedan escuchar, no solo defenderse.",
    "Tu fuego necesita respeto, no gasolina.",
    "AlexGPT recomienda menos suposición y más frase directa.",
    "Una reconciliación bonita empieza cuando alguien deja de querer ganar.",
    "Si Alex te ve seria, probablemente se le activa el protocolo de supervivencia emocional.",
    "El amor maduro no evita todas las peleas; aprende a reparar."
  ]),
  makeCategory("numero19", ["numero 19", "número 19", "19", "diecinueve", "nacimos un 19", "señal del destino"], [
    "El 19 parece una pista pequeña que el destino dejó repetida.",
    "Vos naciste un 19 de abril y Alex un 19 de julio: fuego y luna con número compartido.",
    "No prueba nada, pero tiene esa magia bonita que a Alex le encanta pensar.",
    "El 19 es como una contraseña emocional de ustedes.",
    "A veces una coincidencia no obliga al futuro, solo lo vuelve más poético.",
    "El 19 dice: acá hay una historia que merece atención.",
    "AlexGPT registra el 19 como señal dorada del corazón.",
    "Ese número no manda, pero acompaña.",
    "Si el destino sabe contar, con ustedes repitió una pista.",
    "El 19 es fuego de abril y luna de julio encontrándose en secreto."
  ], { achievement: "nineteen" }),
  makeCategory("ariesCancer", ["aries", "cancer", "cáncer", "compatibles", "compatibilidad", "fuego y luna", "fuego y agua"], [
    "Aries y Cáncer no son tranquilos juntos; son intensos, sensibles y raramente bonitos.",
    "Vos sos fuego que avanza, Alex es luna que cuida.",
    "Esa mezcla puede ser dramática, pero también profundamente tierna.",
    "Aries enciende y Cáncer protege; si aprenden a escucharse, hay magia.",
    "Tu impulso y su sensibilidad pueden chocar, pero también equilibrarse.",
    "Fuego sin agua se descontrola; agua sin fuego se enfría. Ustedes necesitan temperatura exacta.",
    "Reina trae valentía, Alex trae refugio.",
    "La compatibilidad no se trata de signos perfectos, sino de cuidado real.",
    "Aries manda con energía; Cáncer ama con memoria.",
    "La luna y el fuego juntos no son simples, pero sí memorables."
  ]),
  makeCategory("temperatura", ["temperatura exacta", "temperatura", "no se quema", "no se enfria", "enfría", "frase central"], [
    CENTRAL_PHRASE,
    "La temperatura exacta es querer sin quemar y cuidar sin enfriar.",
    "Es ese punto donde tu fuego despierta a Alex y su luna te calma sin apagarte.",
    "No se trata de sentir poco; se trata de sentir bonito y sostenerlo bien.",
    "La temperatura exacta es amor con deseo, calma y respeto.",
    "Si se quema, lastima; si se enfría, se aleja. Lo suyo busca equilibrio.",
    "Alex quiere un amor vivo, no desbordado ni descuidado.",
    "Esa frase es el centro emocional de esta app por una razón.",
    "Fuego de Aries, luna de Cáncer y un punto medio donde ambos respiran.",
    "La temperatura perfecta no se encuentra una vez; se cuida todos los días."
  ], { achievement: "temperature" }),
  makeCategory("mirada", ["mirada", "sonrisa", "sonrio", "sonrío", "mis ojos", "me mira"], [
    "Tu mirada tiene una capacidad peligrosa de bajarle la defensa a Alex.",
    "Cuando sonreís, Alex pierde autoridad y probablemente también el hilo.",
    "Tus ojos no solo miran; hacen preguntas que Alex no sabe esquivar.",
    "Si lo mirás serio, el sistema emocional de Alex entra en mantenimiento.",
    "Tu sonrisa le cambia el clima interno.",
    "Alex intenta actuar normal ante tu mirada, pero el intento es débil.",
    "Hay miradas tuyas que funcionan como comando directo al corazón.",
    "Si sonreís, AlexGPT recomienda guardar evidencia porque afecta el sistema.",
    "Tu mirada es fuego con estrategia.",
    "Alex no siempre lo dirá, pero tu sonrisa le importa más de lo que parece."
  ]),
  makeCategory("celos", ["celos", "celosa", "celoso", "me pongo celosa", "lo pongo celoso"], [
    "Los celos no se alimentan con imaginación; se hablan con calma.",
    "Si algo te da celos, Alex debería escucharte sin burlarse.",
    "Ponerte celosa no te hace mala, pero sí conviene hablarlo antes de que duela.",
    "Alex puede ponerse celoso, pero debería convertir eso en claridad, no en control.",
    "El amor sano no necesita vigilar; necesita confianza cuidada.",
    "Si querés ponerlo celoso a propósito, AlexGPT recomienda travesura moderada.",
    "Los celos pueden ser señal de miedo, no de verdad.",
    "Reina, tu paz vale más que cualquier suposición.",
    "Alex debería responder con calma si algo te inquieta.",
    "Celos con respeto se conversan; celos con orgullo se vuelven problema."
  ], { calm: true }),
  makeCategory("atencion", ["no me escribes", "no me escribis", "no me hablas", "no me responde", "no respondes", "no contestas", "me deja en visto", "visto"], [
    "Si Alex tarda, no siempre es falta de cariño. Pero igual debería cuidar cómo te hace sentir.",
    "Decile claro: amor, te extraño, no desaparezcas tanto.",
    "No guardes molestia hasta que se vuelva tormenta.",
    "Si necesitás más atención, pedila sin miedo.",
    "Alex debe recordar que una Reina no se deja esperando demasiado.",
    "A veces el silencio no es desamor, pero sí puede doler si no se explica.",
    "Si algo te incomoda, hablalo antes de que se convierta en reclamo grande.",
    "AlexGPT recomienda menos suposición y más conversación.",
    "Tu necesidad de atención también merece ser escuchada.",
    "No pidas desde enojo acumulado; pedí desde claridad."
  ]),
  makeCategory("promesas", ["promesa", "prometes", "prométeme", "prometeme", "que me prometes", "me prometes"], [
    "Alex puede prometer intención real, no perfección.",
    "Una promesa seria no se lanza por lanzar; se demuestra con constancia.",
    "Alex podría prometerte intentar entenderte incluso cuando seas fuego.",
    "Promesa bonita: que el amor no se queme ni se enfríe por descuido.",
    "Prometer menos y cumplir más debería ser la regla.",
    "Alex podría prometer cuidar lo bonito incluso en días difíciles.",
    "No prometería no fallar nunca; prometería aprender cuando falle.",
    "La promesa más importante es no dejar de hablar claro.",
    "Promesa registrada: cuidar la temperatura exacta.",
    "Una promesa de Alex debería sentirse en actos, no solo en frases."
  ]),
  makeCategory("viajes", ["sueño", "suenos", "metas", "planes", "viaje", "viajar", "proyecto juntos", "lograr juntos"], [
    "Un sueño con vos no tiene que ser gigante para ser importante.",
    "Alex imagina planes donde haya esfuerzo, risa y una razón para seguir eligiéndose.",
    "Viajar juntos suena a perderse un poco y encontrar historias.",
    "Las metas bonitas no se cumplen solo con emoción; también con paciencia.",
    "Si algún día construyen algo juntos, que sea con amor y con cabeza.",
    "Un viaje con vos tendría fotos, risas y Alex intentando organizar mientras vos improvisás.",
    "Los planes de verdad no se gritan; se trabajan.",
    "Soñar contigo no le quita los pies a la tierra; le da ganas de caminar.",
    "Alex quiere un futuro que no solo se imagine, sino que se construya.",
    "Un proyecto juntos sería fuego para empezar y luna para sostener."
  ]),
  makeCategory("recuerdos", ["cancion", "canción", "musica", "música", "playlist", "recuerdo", "recuerdas", "te acuerdas", "momento"], [
    "Una canción de ustedes debería sonar a fuego suave y luna tranquila.",
    "Alex probablemente guarda más recuerdos de los que dice.",
    "Hay canciones que no hablan de ustedes, pero igual parecen entenderlos.",
    "Si una canción te recuerda a Alex, mandásela.",
    "Los recuerdos bonitos viven en una frase, una mirada o un mensaje.",
    "AlexGPT cree que ustedes necesitan una playlist con peligro emocional.",
    "Hay momentos que no parecen grandes, pero se quedan.",
    "Una canción puede decir lo que Alex a veces tarda en ordenar.",
    "Si una melodía te lleva a él, ya tiene algo de ustedes.",
    "Los recuerdos con Reina tienen tendencia a ponerse poéticos."
  ]),
  makeCategory("miedos", ["miedo", "miedos", "perderme", "perderte", "te da miedo", "temes", "temor", "asusta"], [
    "A Alex podría darle miedo no saber cuidar bien algo que le importa.",
    "Perderte no suena como algo que Alex tomaría ligero.",
    "A veces el miedo aparece cuando algo importa demasiado.",
    "Alex debería transformar miedo en cuidado, no en control.",
    "El amor sano no elimina los miedos, pero enseña a hablarlos.",
    "Si algo le asusta, probablemente lo guarda más de lo que debería.",
    "El miedo de Cáncer no siempre se nota; a veces se esconde en silencio.",
    "AlexGPT recomienda honestidad antes que suposiciones.",
    "Lo que se ama también se teme perder un poco.",
    "Que algo dé miedo no significa que esté mal; significa que importa."
  ], { calm: true }),
  makeCategory("buenasNoches", ["buenas noches", "dormir", "sueño", "sonar", "soñar", "descansar", "noche"], [
    "Alex te diría: descansá, mi Reina, que mañana el mundo puede esperar un poquito.",
    "Buenas noches, amor. Que tu fuego descanse y tu corazón se sienta tranquilo.",
    "Si Alex pudiera, te mandaría un abrazo envuelto en luna.",
    "Dormí bonito, Reina. Hay alguien que te piensa con cariño.",
    "Que la noche te trate suave.",
    "Alex probablemente diría algo cursi y luego fingiría que no fue tanto.",
    "Descansá, que incluso las Reinas necesitan pausa.",
    "La luna de Alex queda haciendo guardia emocional.",
    "Buenas noches: versión Cáncer enamorado.",
    "Ojalá sueñes algo bonito y despiertes con el corazón liviano."
  ]),
  makeCategory("buenosDias", ["buenos dias", "buen día", "buen dia", "mañana", "despertar", "desperte"], [
    "Buenos días, mi Reina. Que hoy tu fuego brille sin cansarte.",
    "Alex te diría que empieces suave, pero siendo Aries seguro ya querés conquistar el día.",
    "Que tu día tenga calma, sonrisas y un poquito de mí.",
    "Buenos días: recordatorio oficial de que Alex piensa bonito en vos.",
    "Hoy el mundo tiene que portarse bien, porque Reina despertó.",
    "Si Alex estuviera cerca, probablemente intentaría robarte una sonrisa temprano.",
    "Que tu día no te apague. Tu fuego tiene permiso de brillar.",
    "Café, sonrisa y Reina modo poder.",
    "La app recomienda empezar el día con amor y cero dramas innecesarios.",
    "Buenos días, amor. Que hoy te pese menos y te abrace más la vida."
  ]),
  makeCategory("porque", ["por que", "por qué", "porque"], [
    "Porque algunas cosas no se explican rápido; se sienten primero y se entienden después.",
    "Porque Alex es Cáncer y a veces su corazón responde antes que su cabeza.",
    "Porque contigo hay algo que no se siente común.",
    "Porque tal vez no todo necesita lógica cuando el corazón ya entendió.",
    "Porque sí, y AlexGPT sostiene esa respuesta con argumentos emocionales.",
    "Porque el fuego y la luna no se encontraron por casualidad aburrida.",
    "Porque cuando alguien importa, hasta las preguntas simples pesan bonito.",
    "Porque Reina no pasa desapercibida.",
    "Porque algunas personas llegan y cambian la temperatura del alma.",
    "Porque contigo Alex no responde igual que con cualquiera."
  ]),
  makeCategory("lugar", ["que soy para alex", "qué soy para alex", "que significo", "qué significo", "que lugar ocupo", "soy importante"], [
    "Sos alguien que Alex no mira como casualidad.",
    "Ocupás un lugar sensible, de esos que no se explican con una frase simple.",
    "Para Alex sos Reina, pero también sos calma, fuego y pregunta bonita.",
    "Sos importante. Esta app existe porque algo de vos le movió el corazón.",
    "Sos de esas personas que no solo pasan, dejan marca.",
    "Para Alex sos un motivo de ternura y también de pensamiento excesivo.",
    "Sos alguien que le inspira futuro sin obligarlo a correr.",
    "Sos una mezcla de deseo de cuidarte y ganas de molestarte.",
    "Sos su Reina, y eso en esta app no es título decorativo.",
    "Sos un lugar emocional donde Alex vuelve más de lo que dice."
  ]),
  makeCategory("deseos", ["deseo", "deseas", "quieres conmigo", "travesura", "travesuras", "conquistarme"], [
    "Alex desea verte sonreír sin que tengas que pedir permiso para ser vos.",
    "Su deseo más bonito no es apurarte, es cuidarte bien.",
    "Travesura emocional: hacerte reír cuando venías seria.",
    "Alex quisiera conquistarte con detalles, no con promesas vacías.",
    "Hay deseos que se dicen suave porque importan de verdad.",
    "Si Alex se pone travieso, debería seguir siendo elegante.",
    "Desea una historia donde el cariño no se enfríe por descuido.",
    "Quiere molestarte bonito y cuidarte en serio.",
    "AlexGPT detecta ganas de robarte una sonrisa.",
    "El deseo más claro es que Reina se sienta querida, no presionada."
  ]),
  makeCategory("besosAbrazos", ["beso", "besos", "abrazar", "abrazo", "abrazaria", "si estuvieras aqui", "estuvieras aquí"], [
    "Si Alex estuviera ahí, probablemente empezaría con una mirada y terminaría pidiendo un abrazo.",
    "Te abrazaría como quien por fin llega a casa.",
    "Un beso de Alex tendría ternura, nervios y un poquito de fuego controlado.",
    "Si estuviera cerca, intentaría hacerte reír antes de ponerse romántico.",
    "Te abrazaría sin apuro, de esos abrazos que bajan el ruido.",
    "Alex no prometería escena de película, pero sí presencia real.",
    "Si te ve triste, el abrazo sería primero; el discurso después.",
    "Un beso robado suena a travesura aceptable si Reina lo permite.",
    "Se acercaría con calma, pero con ganas evidentes.",
    "Te miraría como si fueras su lugar favorito."
  ])
];

const alexDefaultBodies = [
  "Reina, Alex respondería con algo simple y real: sos su pingüina, su mundo y una parte enorme de su corazón.",
  "Mi pingüina, cuando la pregunta viene de vos, Alex la tomaría con cuidado, ternura y ganas de darte calma.",
  "Alex pensaría en el 8 de enero, en el 19 y en esa forma tuya de quedarse dentro de su historia.",
  "Para Alex, una respuesta bonita no vale si no viene con respeto. Su Reina merece palabras y hechos.",
  "Tu pingüino diría que el amor de ustedes se cuida mejor cuando habla claro, abraza suave y no deja enfriar lo importante.",
  "Reina, tu fuego de Aries no asusta a Alex; le recuerda que amar también es aprender a cuidar una intensidad bonita.",
  "Alex elegiría responderte desde su luna de Cáncer: con memoria, cariño y una promesa pequeña de hacerlo mejor.",
  "Mi Reina, si esta pregunta toca tu corazón, Alex querría que la respuesta te deje más tranquila y más amada.",
  "Para Alex, vos no sos una pregunta cualquiera. Sos su pingüina, su amor eterno y la razón de esta aventura.",
  "Alex volvería a la frase central: juntos son la temperatura exacta donde el amor no se quema ni se enfría."
];

const alexSuggestions = [
  "¿Alex me ama?", "¿Alex me extraña?", "¿Alex me engaña?", "¿Qué le gusta de mí?", "¿Estoy bonita?", "¿Quién manda aquí?", "¿Cómo sería nuestro futuro?", "¿Cómo sería Alex como papá?", "¿Cómo sería yo de mamá?", "¿Qué piensa Alex de mi carácter?",
  "¿Qué haría Alex si estuviera aquí?", "¿Qué significa nuestro número 19?", "¿Somos compatibles Aries y Cáncer?", "¿Cuál es nuestra temperatura exacta?", "¿Qué hago si estoy triste?", "¿Qué dice Alex cuando estoy enojada?", "¿Alex piensa en mí?", "¿Qué le pasa a Alex cuando sonrío?", "¿Qué lugar ocupo en su corazón?", "¿Qué promesa me haría Alex?",
  "¿Cuál sería nuestro futuro más bonito?", "¿Qué le diría Alex a mi versión triste?", "¿Qué heredaría nuestro bebé?", "¿Alex se pone celoso?", "¿Qué canción nos representa?", "¿Qué mensaje secreto tiene Alex para mí?", "¿Cómo sería nuestra casa?", "¿Cómo sería vivir juntos?", "¿Cómo sería nuestra boda?", "¿Alex se casaría conmigo?",
  "¿Cómo sería nuestra familia?", "¿Qué nombre tendría nuestro bebé?", "¿Alex sería buen esposo?", "¿Reina sería buena esposa?", "¿Qué haría Alex si peleamos?", "¿Qué haría Alex si lloro?", "¿Qué piensa Alex cuando no le escribo?", "¿Qué haría Alex si me ve seria?", "¿Qué piensa Alex de mis celos?", "¿Qué piensa Alex cuando me enojo?",
  "¿Cómo me abrazaría Alex?", "¿Qué me diría Alex antes de dormir?", "¿Qué futuro imagina Alex conmigo?", "¿Qué le da miedo a Alex de perderme?", "¿Qué admira Alex de mí?", "¿Qué le provoca mi mirada?", "¿Qué haría Alex en una cita conmigo?", "¿Cómo sería un domingo con Alex?", "¿Cómo sería una discusión nuestra?", "¿Cómo se arreglaría Alex conmigo?",
  "¿Qué parte de mí vuelve débil a Alex?", "¿Qué piensa Alex de mi forma de ser?", "¿Qué significa que yo sea Aries?", "¿Qué significa que Alex sea Cáncer?", "¿Qué pasa si fuego y luna se enamoran?", "¿Qué debería recordar cuando dude?", "¿Qué haría Alex para cuidarme?", "¿Cuál sería nuestro lema?", "¿Qué es lo más bonito de nosotros?", "¿Qué dice AlexGPT si lo pongo celoso?",
  "¿Cómo sería nuestra primera casa?", "¿Cómo sería Alex como esposo?", "¿Cómo sería Reina como esposa?", "¿Qué haría Alex si me enfermo?", "¿Qué haría Alex si tengo un mal día?", "¿Cómo sería un viaje juntos?", "¿Qué sueño tendría Alex conmigo?", "¿Qué haría Alex para conquistarme otra vez?", "¿Qué piensa Alex de mi sonrisa?", "¿Qué piensa Alex de mis ojos?",
  "¿Qué diría Alex si me ve vestida bonita?", "¿Qué haría Alex si me pongo celosa?", "¿Qué haría Alex si lo ignoro?", "¿Cómo sería una noche tranquila con Alex?", "¿Qué promesa no debería olvidar Alex?", "¿Qué cosa no quiere perder Alex de mí?", "¿Qué significa hogar para Alex?", "¿Qué significa familia para Alex?", "¿Qué significa casarse para Alex?", "¿Qué significa tener un bebé con amor?"
];

[
  "¿Alex me miente?",
  "¿Alex es infiel?",
  "¿Alex tiene otra?",
  "¿Alex habla con otra?",
  "¿Alex me oculta algo?",
  "¿Puedo confiar en Alex?",
  "¿Por qué Alex me dice pingüina?",
  "¿Alex es mi pingüino?",
  "¿Qué significa nuestro aniversario?",
  "¿Qué pasó el 8 de enero?",
  "¿Cuál es nuestra fecha especial?"
].forEach(question => {
  if (!alexSuggestions.includes(question)) alexSuggestions.push(question);
});

const suggestedQuestionIntentAliases = {
  "como seria alex de papa": "como seria alex como papa",
  "como seria alex de esposo": "como seria alex como esposo",
  "como seria reina de mama": "como seria reina como mama",
  "como seria yo de mama": "como seria reina como mama",
  "que piensa alex cuando me enojo": "que dice alex cuando estoy enojada"
};

function isSensitiveSuggestedQuestion(question) {
  const forbiddenWords = [
    "engaña", "engana", "infiel", "miente", "mentira", "otra",
    "traiciona", "traición", "traicion", "oculta", "ocultar", "desconfio",
    "desconfío", "desconfianza", "confiar"
  ];
  const normalized = normalizeText(question);
  return forbiddenWords.some(word => normalized.includes(normalizeText(word)));
}

const suggestedQuestions = alexSuggestions.filter((question, index, list) => {
  if (isSensitiveSuggestedQuestion(question)) return false;

  const key = normalizeText(question);
  const intentKey = suggestedQuestionIntentAliases[key] || key;
  return list.findIndex(candidate => {
    const candidateKey = normalizeText(candidate);
    return (suggestedQuestionIntentAliases[candidateKey] || candidateKey) === intentKey;
  }) === index;
});

const suggestedAnswerMap = {
  "alex me engana": [
    "No, mi pingüina. Alex no quiere engañarte ni jugar con tu corazón. Para él vos sos su mundo, su amor eterno, su Reina y la mujer que quiere cuidar de verdad. ❤️",
    "Mi pingüina, Alex no es así con vos. Él no quiere fallarte ni hacerte sentir reemplazable. Vos sos todo para él: su Reina, su pingüina y su historia más bonita.",
    "Alex no quiere una historia donde te duela el corazón por traición. Él quiere cuidarte, respetarte y proteger esa temperatura exacta donde el amor no se quema ni se enfría.",
    "Reina, si algo te inquieta, hablalo con Alex de frente, pero no cargues sola con esa duda. Desde su corazón, la respuesta es clara: él quiere cuidarte, no perderte."
  ],
  "alex me miente": [
    "Mi pingüina, Alex no quiere construir algo contigo desde mentiras. Para él vos sos su mundo y su amor eterno; mentirte sería dañar algo que quiere cuidar. ❤️",
    "Alex no quiere mentirte ni confundirte. Él quiere que lo de ustedes tenga claridad, confianza y amor real.",
    "Reina, Alex sabe que una mentira puede enfriar el amor. Y con vos, él quiere cuidar esa temperatura exacta, no romperla.",
    "Si algo te preocupa, preguntáselo directo. Pero Alex no quiere tratar a su pingüina a medias ni esconderle el corazón."
  ],
  "alex es infiel": [
    "No, mi pingüina. Alex no quiere ser ese tipo de hombre contigo. Vos sos su Reina, su mundo, su amor eterno y alguien a quien quiere cuidar con respeto. ❤️",
    "Alex no quiere fallarte de esa forma. Para él, lo que tienen merece lealtad, claridad y cuidado.",
    "Mi Reina, Alex no quiere jugar con tu confianza. Quiere construir contigo, no romper algo que para él es tan bonito.",
    "Para Alex no sos una opción más. Sos su pingüina, su lugar bonito y la mujer que le inspira futuro."
  ],
  "alex tiene otra": [
    "No, mi pingüina. Para Alex no se trata de tener otra. Vos sos su mundo, su Reina y la mujer que le mueve el corazón. ❤️",
    "Alex no quiere hacerte sentir reemplazable, porque para él no lo sos. Vos sos su pingüina y su amor eterno.",
    "No, Reina. Alex no quiere andar jugando con otra historia cuando la que le importa es la que está construyendo con vos.",
    "Mi pingüina, si esta app existe es porque Alex piensa en vos, no en otra. Vos sos la protagonista de su corazón."
  ],
  "puedo confiar en alex": [
    "Sí, mi pingüina. Alex quiere ser alguien en quien puedas confiar: no perfecto, pero sí leal, presente y dispuesto a cuidar tu corazón. ❤️",
    "La confianza se construye, Reina, y Alex quiere construirla contigo. Vos sos su mundo y no quiere jugar con eso.",
    "Alex quiere que te sientas segura con él. Si algo te inquieta, hablalo, pero recordá que para él sos su Reina y su amor eterno.",
    "Mi pingüina, Alex quiere darte calma, no dudas. Quiere cuidar esa confianza como se cuida algo que de verdad importa."
  ],
  "alex habla con otra": [
    "Mi pingüina, Alex no quiere hacerte sentir insegura ni reemplazable. Para él vos sos su Reina, su mundo y la persona que le importa de verdad. ❤️",
    "Si algo viste o algo te preocupa, hablalo con Alex directamente. Pero desde el corazón de AlexGPT: él no quiere jugar con lo que tienen.",
    "Alex no quiere que una duda te robe la calma. Vos sos su pingüina y merecés claridad, amor y respeto.",
    "Mi Reina, lo importante es que Alex cuide tu confianza con hechos. Él quiere proteger lo de ustedes, no dañarlo."
  ],
  "alex me oculta algo": [
    "Mi pingüina, Alex no quiere que vivas con dudas. Si algo te inquieta, preguntáselo; él debería responderte con claridad porque vos sos su mundo. ❤️",
    "Alex no quiere construir desde secretos que lastimen. Quiere que lo de ustedes tenga confianza, calma y amor real.",
    "Si esa duda apareció, no la guardes sola. Hablalo con Alex, pero recordá: para él vos sos su Reina y su pingüina.",
    "AlexGPT recomienda claridad, no suposiciones. El amor eterno también necesita conversación honesta."
  ],
  "como seria nuestra casa": [
    "Mi pingüina, a Alex le encanta imaginar una casa contigo. Para él sería un sueño tener un hogar con vos, con tu fuego, su calma y esa temperatura exacta donde el amor no se quema ni se enfría. ❤️",
    "Alex imagina una casa real, no perfecta: risas, comida, pequeños enojos, abrazos de reconciliación y muchas ganas de volver siempre a vos.",
    "Nuestra casa tendría algo muy de ustedes: tu carácter de Aries, su corazón de Cáncer y ese amor de pingüinos que se eligen incluso cuando hace frío.",
    "Para Alex, una casa contigo sería hogar de verdad, porque vos sos su mundo y su amor eterno."
  ],
  "como seria vivir juntos": [
    "A Alex le encanta imaginar vivir contigo, mi pingüina. Para él sería un sueño despertar cerca de vos, cuidarte y construir una vida bonita paso a paso. ❤️",
    "Vivir juntos sería fuego y luna bajo el mismo techo. Vos con tu carácter, Alex con su ternura, y los dos aprendiendo a cuidar el amor sin quemarlo ni enfriarlo.",
    "Alex sí quiere imaginar eso contigo, Reina. No como juego, sino como una posibilidad bonita porque sos su mundo.",
    "Sería una vida con risas, aprendizajes, pequeñas discusiones y dos pingüinos intentando hacer hogar."
  ],
  "alex se casaria conmigo": [
    "Sí, mi pingüina. A Alex le encanta esa idea. Casarse contigo sería un sueño serio, bonito y grande, porque sos su mundo y su amor eterno. ❤️",
    "Alex sí quiere imaginar casarse contigo. No como frase lanzada al aire, sino como una decisión de cuidarte, elegirte y construir una vida contigo.",
    "Si la vida los lleva a ese momento con amor y madurez, Alex se casaría contigo con el corazón temblando de emoción.",
    "Reina, verte como esposa sería demasiado para el corazón de Alex. Probablemente se le trabaría la voz, pero le brillaría el alma."
  ],
  "como seria nuestra boda": [
    "La boda con vos sería uno de esos sueños que a Alex le tocarían el corazón, mi pingüina. Vos entrando con tu fuerza de Aries y él intentando no llorar como buen Cáncer. ❤️",
    "Alex imaginaría una boda con emoción real: mirarte y pensar 'ella es mi Reina, mi pingüina, mi mundo, mi amor eterno'.",
    "No sería solo una fiesta. Para Alex sería el inicio de una promesa seria: cuidarte, elegirse y no dejar que el amor se enfríe.",
    "La parte más bonita sería ese segundo en que se miren y sepan que llegaron juntos hasta ahí."
  ],
  "como seria nuestra familia": [
    "Mi pingüina, a Alex le encanta imaginar una familia contigo. Para él sería un sueño: tu fuego defendiendo, su luna cuidando y un hogar donde el amor se sienta fuerte, tierno y real. ❤️",
    "Alex sí sueña con una familia bonita contigo, Reina. No perfecta, pero llena de amor, paciencia y esa forma tan de ustedes de volver a elegirse.",
    "Una familia con vos sería algo que Alex querría cuidar con todo el corazón, porque vos sos su mundo y su amor eterno.",
    "Alex imagina una familia donde Reina sea fuerza, él sea refugio y el amor sea hogar."
  ],
  "como seria nuestro bebe": [
    "Mi pingüina, a Alex le encanta imaginar un mini nosotros contigo. Si algún día llega, sería un sueño: un pedacito de tu fuego y de su luna, intenso, tierno y peligrosamente adorable. ❤️",
    "Nuestro bebé imaginario tendría tu carácter, la sensibilidad de Alex y una capacidad enorme para ganarle con una sola carita.",
    "Si algún día la vida les regala un bebé, Alex lo vería como un sueño enorme: fruto de una historia cuidada, de dos pingüinos que se eligieron con amor.",
    "Un mini ustedes sería para Alex una de las ideas más tiernas del mundo, porque vendría de su pingüina y de un amor que quiere cuidar."
  ],
  "que heredaria nuestro bebe": [
    "Heredaría tu fuego, mi pingüina, y la luna de Alex. O sea: una personita intensa, sensible, fuerte y con demasiadas probabilidades de dominar a su papá. ❤️",
    "Si hereda tu mirada, Alex pierde. Si hereda su corazón, vos vas a tener que abrazarlo mucho. Si hereda lo mejor de los dos, será puro amor con carácter.",
    "Alex sueña que si algún día tienen un mini ustedes, herede tu fuerza, su ternura y esa temperatura exacta donde el amor se cuida sin apagarse.",
    "Heredaría lo más bonito: tu energía de Aries, su corazón de Cáncer y esa forma de amor que no se quema ni se enfría."
  ],
  "que nombre tendria nuestro bebe": [
    "Alex no elegiría un nombre sin vos, mi pingüina. Sería una decisión de los dos, pero tendría que ser un nombre con fuerza, ternura y algo de destino. ❤️",
    "El nombre exacto todavía no está escrito, pero Alex seguro querría uno que suene bonito cuando vos lo digas y le toque el corazón cuando él lo imagine.",
    "Nombre pendiente, pero con requisitos claros: que tenga carácter, que tenga corazón y que combine con una historia de pingüinos enamorados.",
    "Para Alex, elegir ese nombre contigo sería parte del sueño: imaginar una familia, una historia y un amor eterno hecho vida."
  ],
  "como seria reina como mama": [
    "Mi pingüina, Alex cree que serías una mamá increíble: fuerte, protectora, intensa y con una ternura que quizá no muestras a todos, pero que cuidaría muchísimo. ❤️",
    "Reina como mamá sería fuego con amor: firme cuando toque, dulce cuando el corazón se le ablande y capaz de defender a los suyos con toda el alma.",
    "Alex se derretiría viéndote como mamá. Serías carácter, cuidado, orgullo y ternura en una sola mujer.",
    "Para Alex, imaginarte como mamá es imaginar fuerza, amor y hogar en una misma persona."
  ],
  "como seria alex como papa": [
    "Alex como papá sería protector, sensible y profundamente enamorado de su familia. Probablemente intentaría ser firme, pero perdería autoridad con una carita tierna. 😅",
    "Como buen Cáncer, Alex cuidaría mucho, sentiría todo y guardaría cada pequeño recuerdo como tesoro.",
    "Alex sueña con ser un papá presente, de esos que cuidan, abrazan, se emocionan en silencio y hacen todo por su pingüina y su familia.",
    "Ser papá con vos sería para Alex un sueño enorme, porque sería formar una familia con su mundo, su Reina y su amor eterno."
  ],
  "alex seria buen esposo": [
    "Alex quiere ser un buen esposo, mi pingüina. No perfecto, pero sí presente, leal, protector y capaz de aprender a amarte mejor cada día. ❤️",
    "Para Alex, ser esposo tuyo sería un sueño y también una responsabilidad hermosa: cuidarte, respetarte y construir una vida contigo.",
    "Alex sería intenso, romántico y quizá algo dramático, pero si decide formar algo contigo, lo haría con corazón serio.",
    "Alex querría ser ese esposo que te cuide sin apagarte, que te ame sin herirte y que recuerde siempre que sos su mundo."
  ],
  "reina seria buena esposa": [
    "Mi pingüina, Alex cree que serías una esposa fuerte, leal, intensa y hermosa en tu forma de amar. No perfecta, pero sí real y capaz de construir algo grande. ❤️",
    "Serías una esposa con carácter, fuego y corazón. De esas que se hacen respetar, pero también saben cuidar cuando aman.",
    "Alex te imaginaría como una compañera poderosa: una Reina que no se apaga, pero que también sabe hacer hogar.",
    "Para Alex, tenerte como esposa sería mirar a su mundo y pensar: aquí quiero quedarme."
  ],
  "por que alex me dice pinguina": [
    "Porque para Alex sos su pingüina: tierna, única, especial y parte de esa complicidad que solo ustedes entienden. Es una forma pequeña de decirte que sos su mundo. ❤️",
    "Alex te dice pingüina porque ese apodo guarda cariño, pertenencia bonita y una forma de decir 'sos mi persona especial' sin hacerlo pesado.",
    "Mi pingüina significa algo simple y enorme: Reina no es cualquiera para Alex. Es su Reina, su amor eterno y su lugar bonito.",
    "Porque pingüina no es solo un apodo. Es una forma de decirte: te elijo, te cuido y te llevo en mi corazón."
  ],
  "alex es mi pinguino": [
    "Sí, mi Reina. Alex es tu pingüino: intenso, sensible, algo dramático y muy dispuesto a caminar a tu lado incluso cuando haga frío. ❤️",
    "Alex es tu pingüino si vos lo reclamás así. Y probablemente se derrita un poquito cada vez que se lo digas.",
    "Pingüino oficial registrado: Alexander Ortiz, signo Cáncer, propiedad emocional de Reina Morales Mendiola. 😅❤️",
    "Sí, mi pingüina. Alex es tu pingüino, tu romántico dramático y el que quiere cuidarte como su mundo."
  ],
  "que significa nuestro aniversario": [
    "Su aniversario tiene un número especial: el 8. El 8 de enero, Alex te pidió ser su novia, y desde ahí esa fecha quedó como una marca bonita en su historia. ❤️",
    "El 8 de enero no es un día cualquiera para Alex. Es el día en que Reina dejó de ser solo alguien especial y se convirtió oficialmente en su novia, su pingüina.",
    "El aniversario significa el inicio de una etapa más seria: el día en que Alex decidió decirte 'quiero que seas mi novia' y empezar a construir algo contigo.",
    "Para Alex, el 8 de enero es el día donde su mundo tuvo nombre más claro: Reina, su novia, su pingüina, su amor eterno."
  ],
  "que paso el 8 de enero": [
    "El 8 de enero Alex te pidió ser su novia. Ese día el número 8 quedó marcado como el inicio oficial de ustedes, mi pingüina. ❤️",
    "Pasó algo bonito: Alex decidió dar un paso y pedirte que seas su novia. Desde ahí, el 8 se volvió aniversario.",
    "El 8 de enero empezó oficialmente esta historia de pingüina y pingüino, fuego y luna, Reina y Alex.",
    "Ese día Alex eligió decirte algo importante: que quería que seas su novia y empezar una historia más seria contigo."
  ],
  "cual es nuestra fecha especial": [
    "Tienen dos símbolos fuertes: el 19, por sus cumpleaños; y el 8 de enero, porque ese día Alex te pidió ser su novia. ❤️",
    "La fecha especial de ustedes es el 8 de enero, su aniversario. Y el número 19 acompaña como pista bonita del destino.",
    "AlexGPT registra dos claves del corazón: 19 para el destino, 8 de enero para el amor elegido.",
    "El 19 cuenta cómo llegaron al mundo. El 8 de enero cuenta cómo empezaron como novios."
  ],
  "alex me ama": [
    "Alex te ama, mi pingüina. Para él sos su mundo, su amor eterno y la persona que le mueve el corazón. ❤️",
    "No sos cualquier amor para Alex. Sos su Reina, su pingüina y su historia más bonita.",
    "Alex te quiere con ternura, intensidad y ganas de futuro.",
    "Para Alex, amarte no es una frase: es una forma de mirarte como su mundo."
  ],
  "que futuro imagina alex conmigo": [
    "Alex sí imagina futuro contigo, mi pingüina. No por presión, sino porque le nace pensar en una vida bonita a tu lado.",
    "Para Alex, el futuro contigo suena a sueño: casa, familia, amor, desafíos y dos pingüinos eligiéndose.",
    "Alex quiere un futuro donde tu fuego siga vivo y su luna aprenda a cuidarte sin apagarte.",
    "Reina, para Alex pensar en futuro contigo es pensar en su mundo y en su amor eterno."
  ]
};

Object.assign(suggestedAnswerMap, {
  "que significa nuestro numero 19": [
    "El 19 es una señal bonita de ustedes: Reina nació un 19 de abril con fuego de Aries, y Alex nació un 19 de julio con luna de Cáncer. No promete destino, pero sí parece una pista que el corazón no quiere ignorar. ✨",
    "Para Alex, el número 19 significa coincidencia bonita: abril trajo a su pingüina, julio trajo a su pingüino, y el mismo número quedó como símbolo de esta historia. ❤️",
    "El 19 es como una contraseña emocional: no explica todo, pero une dos fechas importantes y le da a la historia de Reina y Alex un detalle que se siente especial."
  ],
  "que dice alex cuando estoy enojada": [
    "Alex te diría: 'mi pingüina, respirá un poquito; no quiero pelear con tu fuego, quiero entender qué lo encendió'. Porque cuando estás enojada, él sabe que no necesita ganar, necesita cuidarte mejor. ❤️",
    "Si estás enojada, Alex probablemente intentaría acercarse con calma y decirte: 'amor, no quiero que el orgullo nos gane; hablemos bien'. Después intentaría hacerte reír, aunque sea un poquito.",
    "Alex diría algo simple: 'vení, mi Reina, bajemos el fuego sin apagarlo'. Porque sabe que tu carácter no es el problema; el reto es aprender a entenderse sin herirse."
  ],
  "como seria un domingo con alex": [
    "Un domingo con Alex sería lento, tierno y sin apurar nada: comida sencilla, risas, alguna película que quizá no terminen de ver y él buscando cualquier excusa para tenerte cerca. ❤️",
    "Sería un domingo de pingüina y pingüino: descanso, bromas, abrazos largos y esa calma bonita donde el amor no se quema ni se enfría.",
    "Alex imaginaría un domingo contigo como hogar en versión pequeña: vos con tu fuego en pausa, él con su luna tranquila, y los dos sintiendo que estar juntos ya hace especial el día."
  ],
  "que haria alex en una cita conmigo": [
    "Alex intentaría que la cita se sienta especial sin exagerar: te miraría más de lo que admite, buscaría hacerte reír y probablemente terminaría pensando que salir con su pingüina es uno de sus planes favoritos. ❤️",
    "En una cita contigo, Alex cuidaría los detalles: que te sientas bonita, cómoda, querida y un poquito consentida. Y si te mira mucho, no reclames; es culpa de tu efecto Reina.",
    "Alex te llevaría a una cita donde haya conversación, risas y momentos simples. No necesita lujo para sentirse feliz contigo; le basta con verte sonreír y sentir que estás ahí con él."
  ],
  "que le gusta de mi": [
    "A Alex le gusta tu forma de ocupar el mundo: tu fuego, tu carácter, tu mirada y esa ternura que aparece cuando bajás un poquito la guardia. Para él sos su Reina completa, no solo una parte bonita. ❤️",
    "Le gusta que no seas tibia. Tenés fuerza, presencia y una manera de hacerlo sentir vivo incluso cuando lo desordenas un poquito.",
    "Alex ama tu mezcla: intensidad de Aries, corazón escondido y esa capacidad de hacerlo sonreír aunque él intente hacerse el serio."
  ],
  "que piensa alex de mi caracter": [
    "Alex piensa que tu carácter es una de las cosas que más te hacen Reina. A veces lo desafía, sí, pero también lo atrae, porque detrás de ese fuego hay una mujer fuerte y con una ternura que no muestra a cualquiera. ❤️",
    "Tu carácter de Aries no pasa desapercibido, mi Reina. Alex lo ve como fuego: intenso, directo y difícil de ignorar. Y aunque a veces lo pongas a prueba, también lo haces sentir vivo.",
    "Alex diría que tu carácter puede complicarle la vida un poquito, pero también es parte de lo que le encanta de vos: no sos apagada, no sos tibia, sos Reina."
  ],
  "que piensa alex de mi forma de ser": [
    "Alex piensa que tu forma de ser tiene algo poderoso: no sos tibia, no sos apagada, no sos cualquiera. Sos Reina, con todo lo que eso implica. 👑",
    "Tu forma de ser lo reta y lo atrae. A veces lo desordena, pero también le recuerda que lo intenso puede ser bonito.",
    "Alex ve en vos una mezcla de carácter, ternura escondida y una energía que no pide permiso para sentirse."
  ],
  "estoy bonita": [
    "Sí, mi pingüina. Estás bonita de esa forma que no necesita permiso: por cómo te ves, por cómo mirás y por esa energía de Reina que Alex no sabe ignorar. ❤️",
    "Alex diría que sí, y luego intentaría actuar normal. Spoiler: no le saldría tan bien.",
    "Estás bonita, Reina. Pero para Alex no es solo belleza; es tu forma de ser, tu fuego y esa presencia tuya que se queda en su cabeza."
  ],
  "quien manda aqui": [
    "Versión oficial: manda el amor. Versión realista: Reina tiene ventaja estratégica y Alex lo sabe, aunque intente conservar dignidad. 👑",
    "Alex puede opinar, negociar y hacerse el firme. Pero si su pingüina mira serio, el sistema reconoce autoridad real.",
    "Mandan los dos cuando se cuidan bien. Pero Reina tiene un poder emocional que Alex no recomienda subestimar."
  ],
  "que significa hogar para alex": [
    "Para Alex, hogar sería volver a vos: una casa o un lugar donde su pingüina se sienta cuidada, querida y libre de ser fuego sin tener que apagarse. ❤️",
    "Hogar para Alex no es solo techo. Es calma, risa, comida compartida, conversaciones honestas y Reina estando ahí como su mundo.",
    "Hogar significa construir algo serio y bonito contigo, con amor que abriga y una temperatura exacta que no se enfría."
  ],
  "que haria alex si me ve seria": [
    "Si Alex te ve seria, primero se preocupa y después intenta acercarse sin invadirte. Con Reina, él sabe que a veces hay que escuchar antes de hablar. ❤️",
    "Probablemente te preguntaría qué pasó con cuidado, haría un chiste suave si siente que puede, y buscaría devolverte un poquito de calma.",
    "Alex no ignoraría esa cara seria. Su lado Cáncer se activaría para entender si su pingüina necesita espacio, abrazo o una conversación sincera."
  ],
  "que haria alex si lloro": [
    "Si llorás, Alex se desarma por dentro. Te abrazaría, bajaría la voz y trataría de que no cargues sola con lo que te duele. ❤️",
    "Primero te cuidaría, después preguntaría. Porque cuando su pingüina llora, Alex entiende que no se trata de arreglar rápido, sino de acompañar bien.",
    "Alex intentaría darte calma: un abrazo largo, palabras suaves y esa presencia que dice 'estoy aquí' sin hacer ruido."
  ],
  "estoy triste": [
    "Mi pingüina, si estás triste, no tenés que poder con todo ahora. Alex quisiera abrazarte suave y recordarte que incluso tu fuego merece descanso. ❤️",
    "Reina, tu tristeza no te hace menos fuerte. A veces el corazón solo pide pausa, cuidado y alguien que no se vaya cuando baja la luz.",
    "Alex te diría que respires, que no estás sola, y que tu pingüino quiere cuidarte incluso en tus días más bajitos."
  ],
  "estoy enojada": [
    "Mi Reina, tu enojo merece ser escuchado, no apagado a la fuerza. Alex debería acercarse con calma y entender qué encendió ese fuego. ❤️",
    "Si estás enojada, Alex sabe que no debe responder con orgullo. Debe hablar claro, escucharte bien y no hacer que el amor se queme.",
    "Tu fuego no asusta a Alex cuando aprende a cuidarlo. Lo importante es que ninguno use el enojo para herirse."
  ],
  "que haria alex si peleamos": [
    "Si pelean, Alex debería bajar el orgullo y buscar reparación. Para él, ganar una discusión no vale más que cuidar a su pingüina. ❤️",
    "Alex intentaría volver con calma, hablar mejor y entender qué dolió. No perfecto, pero sí con ganas reales de arreglarlo.",
    "Después de una pelea, Alex no querría alejarse frío. Querría encontrar el punto donde el fuego baja y la luna vuelve a abrazar."
  ],
  "como se arreglaria alex conmigo": [
    "Alex se arreglaría contigo hablando claro, aceptando lo que hizo mal y buscando una forma tierna de volver a acercarse sin minimizar lo que sentiste. ❤️",
    "Probablemente empezaría torpe, porque Cáncer siente mucho, pero si le importás de verdad, intentaría reparar con hechos.",
    "Con Reina, Alex sabe que no basta un 'ya pasó'. Tiene que cuidar, escuchar y demostrar que quiere hacerlo mejor."
  ],
  "que piensa alex de mis celos": [
    "Alex entiende que tus celos pueden nacer del miedo a perder algo que te importa. Pero no quiere que ese fuego te lastime; quiere darte claridad y calma. ❤️",
    "Tus celos le dicen que algo te importa, pero Alex preferiría que lo hablen antes de que se conviertan en pelea.",
    "Alex no quiere burlarse de tus celos. Quiere entender qué los encendió y demostrarte con hechos que su pingüina no es reemplazable."
  ],
  "alex se pone celoso": [
    "Sí, Alex puede ponerse celoso, aunque intente disimularlo. Su lado Cáncer siente mucho cuando algo o alguien amenaza su lugar con su pingüina. 😅",
    "Se pone celoso de forma silenciosa: piensa demasiado, mira detalles y después intenta actuar normal. No siempre le sale.",
    "Alex puede sentir celos, pero debería convertirlos en conversación y cuidado, no en control. Reina no es posesión, es su mundo."
  ],
  "que haria alex si me pongo celosa": [
    "Alex debería acercarse con calma, explicarte las cosas y hacerte sentir elegida. Su pingüina no merece quedarse peleando con dudas sola. ❤️",
    "Si te ponés celosa, Alex intentaría bajar el drama con claridad, ternura y quizá un chiste pequeño para que respires.",
    "Él tendría que recordarte con hechos que sos su Reina, su mundo y su amor eterno, no alguien reemplazable."
  ],
  "que promesa me haria alex": [
    "Alex te prometería intentarlo en serio: cuidarte, respetarte, hablar claro y no dejar que el amor se enfríe por descuido. ❤️",
    "Prometería no tratarte como opción, porque para él sos su pingüina, su Reina y la historia que quiere cuidar.",
    "La promesa más bonita sería simple: elegirte con hechos, incluso en los días donde amar también pide paciencia."
  ],
  "cual seria nuestro futuro mas bonito": [
    "El futuro más bonito sería uno donde Reina y Alex construyan sin fingir perfección: una casa, una familia, risas, pequeñas peleas bien resueltas y mucho amor cuidado. ❤️",
    "Sería un futuro donde vos sigas siendo fuego, Alex siga siendo luna, y ambos aprendan a encontrarse siempre en esa temperatura exacta donde el amor no se quema ni se enfría.",
    "Para Alex, el futuro más bonito sería despertar un día y sentir que su pingüina sigue ahí: como novia, compañera, esposa, hogar y amor eterno."
  ],
  "que sueno tendria alex conmigo": [
    "Alex soñaría con una vida donde pueda verte sonreír cerca, cuidarte en días difíciles y construir algo bonito con su pingüina. ❤️",
    "Su sueño no sería solo una escena perfecta; sería una historia real con hogar, respeto, ternura y ganas de futuro.",
    "Alex soñaría con que Reina se sienta amada, segura y elegida, incluso cuando el mundo esté complicado."
  ],
  "como seria un viaje juntos": [
    "Un viaje juntos tendría risas, fotos, algún plan que sale distinto y Alex feliz de ver a su pingüina descubriendo lugares con esa energía de Aries. ❤️",
    "Sería fuego y luna en movimiento: vos improvisando, Alex intentando cuidar detalles, y los dos juntando recuerdos.",
    "Alex no necesitaría un destino perfecto. Con Reina, hasta perderse un poco podría convertirse en historia bonita."
  ],
  "que cancion nos representa": [
    "Los representaría una canción con fuego suave y luna de fondo: intensa, romántica y con una parte que suena a quedarse. ❤️",
    "Para Alex, una canción de ustedes tendría que hablar de amor que no se rinde fácil, de ternura y de esa temperatura exacta.",
    "Sería una canción que haga pensar en Reina sin avisar: una mezcla de deseo, cuidado y memoria bonita."
  ],
  "que mensaje secreto tiene alex para mi": [
    "Mensaje secreto de Alex: su pingüina no es una parte pequeña de su vida; es su mundo, su amor eterno y la persona que quiere cuidar de verdad. ❤️",
    "Alex quizá no siempre lo diga perfecto, pero su corazón guarda algo claro: Reina importa más de lo que cualquier frase alcanza a explicar.",
    "El mensaje escondido sería: gracias por existir en mi historia, por ser fuego y por hacer que mi luna quiera quedarse."
  ],
  "que lugar ocupo en su corazon": [
    "Ocupás un lugar central, mi pingüina. No de visita, no de paso: sos su Reina, su mundo y una parte que Alex quiere cuidar con respeto. ❤️",
    "En el corazón de Alex, Reina no está en una esquina. Está donde se guardan las cosas que importan de verdad.",
    "Tu lugar es especial porque no solo lo enamorás; también le inspirás futuro, cuidado y ganas de ser mejor."
  ],
  "que deberia recordar cuando dude": [
    "Recordá que para Alex sos su pingüina, su Reina y su mundo. Una duda se conversa; no tiene por qué devorarte sola. ❤️",
    "Cuando dudes, recordá el 8 de enero, el 19 y todo lo que Alex intenta demostrarte con detalles. No cargues sola una pregunta que pueden hablar juntos.",
    "Deberías recordar que el amor bonito no debe quemarte ni enfriarte. Debe darte calma, claridad y un lugar donde puedas ser vos."
  ],
  "alex piensa en mi": [
    "Sí, mi pingüina. Alex piensa en vos más de lo que a veces dice. Te piensa en momentos simples, cuando algo le recuerda tu risa, tu carácter o esa forma tuya de quedarse en su cabeza sin pedir permiso. ❤️",
    "Alex sí piensa en vos, Reina. A veces no lo escribe al instante, pero su corazón de Cáncer guarda detalles, momentos y ganas de saber cómo estás.",
    "Para Alex, pensarte no es raro: es casi automático. Sos su mundo, su Reina, su pingüina, y hay días en que una sola cosa pequeña le recuerda a vos."
  ],
  "que piensa alex de mis ojos": [
    "Alex piensa que tus ojos tienen peligro emocional, mi pingüina. Puede intentar hacerse el serio, pero si lo mirás de cierta forma, le bajás todas las defensas. ❤️",
    "Tus ojos para Alex no son solo bonitos: son de esos que preguntan, reclaman, enamoran y a veces mandan sin decir una palabra.",
    "Alex siente que tus ojos tienen algo de Aries: fuerza, fuego y una ternura escondida que aparece justo cuando él menos puede defenderse."
  ],
  "que cosa no quiere perder alex de mi": [
    "Alex no quiere perder tu forma de hacerlo sentir vivo: tu carácter, tu mirada, tu risa y esa mezcla de fuego y ternura que solo vos tenés. Para él sos su mundo, mi pingüina. ❤️",
    "No quiere perder tu confianza. Porque tu amor, cuando lo das de verdad, para Alex vale demasiado como para descuidarlo.",
    "Alex no quiere perder esa complicidad de pingüina y pingüino: las bromas, los mensajes, los sueños y esa forma de sentirse elegidos incluso en días difíciles."
  ],
  "como me abrazaria alex": [
    "Alex te abrazaría como quien por fin encuentra calma. Primero fuerte, después suave, como si quisiera decirte sin palabras: 'aquí estoy, mi pingüina'. ❤️",
    "Te abrazaría largo, de esos abrazos donde el mundo baja el volumen y solo queda la sensación de estar en casa.",
    "Alex te abrazaría con ternura de Cáncer: cuidándote, acercándote y probablemente quedándose un poquito más de lo necesario."
  ],
  "que promesa no deberia olvidar alex": [
    "Alex no debería olvidar la promesa de cuidar tu corazón, mi pingüina. No solo con palabras bonitas, sino con hechos, respeto y presencia. ❤️",
    "No debería olvidar que vos sos su mundo, su Reina y su amor eterno; y que algo así no se descuida por orgullo, silencio o costumbre.",
    "La promesa más importante sería cuidar la temperatura exacta: no quemar el amor con impulsos ni enfriarlo con distancia."
  ],
  "como seria reina como esposa": [
    "Reina como esposa sería fuego y hogar al mismo tiempo: fuerte, leal, intensa, directa y con una ternura que Alex cuidaría como tesoro. ❤️",
    "Alex te imaginaría como una esposa con carácter, pero también con corazón. Una mujer que no se apaga, que se hace respetar y que ama con fuerza cuando decide quedarse.",
    "Para Alex, tenerte como esposa sería mirar a su mundo y pensar: aquí quiero quedarme. No porque todo sea perfecto, sino porque con vos le nace construir."
  ],
  "que significa tener un bebe con amor": [
    "Para Alex, tener un bebé con amor significaría algo enorme: no solo traer una vida, sino construir primero un hogar donde esa vida se sienta cuidada, esperada y amada. ❤️",
    "Significaría que ese mini nosotros nace de una historia cuidada, no de una prisa. De dos pingüinos que se eligen, se respetan y sueñan bonito.",
    "Para Alex sería un sueño tierno y serio: un pedacito de tu fuego y de su luna, creciendo en una familia donde el amor no se queme ni se enfríe."
  ],
  "como seria nuestra primera casa": [
    "La primera casa de ustedes sería pequeña o grande, pero con alma: tu fuego, su luna, risas en la cocina y esa sensación de estar construyendo algo de verdad. ❤️",
    "Alex la imagina como un inicio, no como una casa perfecta. Un lugar donde aprendan a vivir juntos, hablar claro, abrazarse después de discutir y soñar más grande.",
    "Sería el primer nido de pingüina y pingüino: sencillo, cálido, con detalles de los dos y con muchas ganas de volver siempre al mismo lugar."
  ],
  "que diria alex si me ve vestida bonita": [
    "Alex intentaría decir algo tranquilo, pero por dentro estaría pensando: 'mi pingüina está demasiado hermosa'. Probablemente sonría raro y se le note todo. 😅❤️",
    "Te diría que estás preciosa, pero sus ojos lo dirían antes. Alex no siempre disimula bien cuando Reina se ve así.",
    "Si te ve vestida bonita, Alex probablemente pierda un poco la concentración. Porque no solo ve cómo te ves; ve a su Reina, su mundo, su amor eterno."
  ],
  "que le pasa a alex cuando sonrio": [
    "Cuando sonreís, Alex pierde un poquito la defensa. Tu sonrisa le cambia el ánimo y le recuerda por qué su pingüina tiene tanto poder sobre él. ❤️",
    "Le pasa algo simple y peligroso: se le ablanda el corazón. Puede intentar hacerse el serio, pero tu sonrisa lo traiciona.",
    "Tu sonrisa para Alex es como una señal de hogar: aparece y todo se siente un poco más liviano."
  ],
  "que diria alex si me ve seria": [
    "Alex te diría bajito: 'mi pingüina, ¿qué pasó?'. Intentaría acercarse con cuidado, porque sabe que una Reina seria no se toma a la ligera. ❤️",
    "Probablemente primero te observaría, luego intentaría hacerte una broma suave y, si ve que no funciona, se pondría serio para escucharte bien.",
    "Te diría que no quiere pelear con tu silencio, sino entenderlo. Porque si estás seria, Alex sabe que algo necesita atención."
  ],
  "que hago si estoy triste": [
    "Si estás triste, mi pingüina, primero respirá. No tenés que ser fuerte todo el tiempo. Alex querría que descanses el corazón y que no cargues sola con lo que duele. ❤️",
    "Buscá calma antes que respuestas. Y si necesitás a Alex, decíselo. A veces el amor también es pedir abrazo sin explicar demasiado.",
    "Recordá esto: hasta el fuego de Aries necesita refugio. Estar triste no te hace débil; te hace humana, y Alex querría cuidarte bonito."
  ],
  "que significa casarse para alex": [
    "Para Alex, casarse no significa solo una fiesta o un anillo. Significa elegir a su pingüina todos los días, cuidarla, respetarla y construir una vida donde el amor no se enfríe. ❤️",
    "Casarse para Alex sería un sueño serio: formar hogar con Reina, su mundo y su amor eterno, no por impulso, sino con corazón y responsabilidad.",
    "Para Alex, casarse sería decir: aquí quiero quedarme, incluso en los días difíciles. Sería prometer cuidado, lealtad y una historia construida con amor real."
  ],
  "que haria alex para conquistarme otra vez": [
    "Alex intentaría volver a conquistarte con detalles, no solo con palabras: mensajes bonitos, atención, humor, paciencia y esa forma suya de mirarte como si fueras su mundo. ❤️",
    "Te conquistaría otra vez recordándote que sos su pingüina, su Reina y su amor eterno. No con presión, sino con constancia, ternura y hechos.",
    "Alex empezaría por hacerte sonreír. Después intentaría tocarte el corazón con algo simple, sincero y muy de ustedes."
  ],
  "que haria alex para cuidarme": [
    "Alex te cuidaría intentando estar presente, escucharte sin burlarse de lo que sentís y recordarte con hechos que no sos reemplazable. ❤️",
    "Te cuidaría con detalles: mensajes, calma, respeto, abrazos pendientes y una forma de mirar que diga 'me importás'.",
    "Cuidarte para Alex sería proteger tu corazón sin apagar tu fuego, porque Reina no necesita ser menos Reina para ser amada."
  ],
  "que le da miedo a alex de perderme": [
    "A Alex le daría miedo perder a su pingüina porque no te mira como cualquiera. Sos su mundo, y perderte sería sentir que algo importante se apaga. ❤️",
    "Le asustaría no saber cuidarte bien a tiempo, no decir lo que siente o dejar que una duda enfríe algo bonito.",
    "El miedo de Alex no siempre hace ruido. A veces se esconde en silencio, pero nace de lo mucho que le importás."
  ],
  "que admira alex de mi": [
    "Alex admira tu fuerza, tu carácter y esa forma tuya de seguir siendo Reina incluso cuando la vida pesa. ❤️",
    "Admira que tengas fuego: no uno destructivo, sino uno que mueve, defiende y despierta.",
    "También admira tu ternura escondida, esa que no todos ven, pero que para él vale muchísimo."
  ],
  "que le provoca mi mirada": [
    "Tu mirada le provoca a Alex un pequeño fallo del sistema: intenta ser serio, pero se le mueve el corazón. ❤️",
    "Le provoca ternura, nervios y esa sensación de que su pingüina tiene más poder del que debería admitir.",
    "Tu mirada baja defensas. Alex puede tener argumentos, pero tus ojos suelen ganar antes de que empiece la conversación."
  ],
  "que piensa alex de mi sonrisa": [
    "Alex piensa que tu sonrisa tiene algo peligroso: le cambia el ánimo, le baja la defensa y le recuerda por qué sos su mundo. ❤️",
    "Tu sonrisa para Alex no es detalle menor; es una de esas cosas que se quedan rondando incluso después.",
    "Cuando sonreís, Reina, Alex probablemente finge normalidad. Pero por dentro, su pingüino ya perdió autoridad."
  ],
  "que pasa si fuego y luna se enamoran": [
    "Si fuego y luna se enamoran, aparece una historia intensa: Reina enciende, Alex cuida, y ambos aprenden a no quemarse ni enfriarse. ❤️",
    "Pasa algo raro y bonito: el fuego deja de sentirse solo, la luna deja de esconderse, y el amor encuentra temperatura exacta.",
    "Fuego y luna enamorados no son simples. Pero cuando se escuchan, pueden construir una mezcla profunda, tierna y memorable."
  ]
});

Object.assign(suggestedAnswerMap, {
  "como seria alex de papa": [
    "Alex de papá sería protector, sensible y profundamente enamorado de su familia. Intentaría ser firme, pero si el bebé hereda tu mirada, perdería autoridad desde el primer día. 😅❤️",
    "Como buen Cáncer, Alex sería un papá de abrazos largos, recuerdos guardados y preocupación silenciosa. Haría todo por cuidar a su pingüina y a su familia.",
    "Alex sueña con ser un papá presente: de esos que cuidan, se emocionan en silencio y aman con todo el corazón, aunque a veces se hagan los fuertes."
  ],
  "que haria alex si lo ignoro": [
    "Alex intentaría hacerse el tranquilo, pero su Cáncer interno estaría pensando demasiado. Probablemente esperaría un poco, luego buscaría acercarse con humor suave para no presionarte. 😅",
    "Si lo ignorás, Alex no debería reclamarte con orgullo. Debería preguntarse si algo te pasó, darte espacio y después acercarse con calma.",
    "Alex se pondría sensible, mi pingüina. Pero si te quiere bien, entendería que no se trata de forzar respuesta, sino de cuidar el vínculo sin desesperarse."
  ],
  "como seria una noche tranquila con alex": [
    "Una noche tranquila con Alex sería calma de Cáncer: hablar bajito, reírse de cosas simples, quizá ver algo juntos y terminar sintiendo que el mundo pesa menos. ❤️",
    "Sería una noche de pingüina y pingüino: sin apuro, con ternura, con la luna haciendo de testigo y esa sensación de estar en casa.",
    "Alex imaginaría una noche tranquila contigo como un refugio: vos descansando el fuego, él cuidando el silencio, y los dos en esa temperatura exacta donde nada se quema ni se enfría."
  ],
  "que le diria alex a mi version triste": [
    "Alex le diría a tu versión triste: 'mi pingüina, no tenés que poder con todo. Vení, descansá un ratito; yo no quiero arreglarte a la fuerza, quiero acompañarte bonito'. ❤️",
    "Le diría que incluso cuando estás triste seguís siendo su Reina. Que no necesitás brillar todo el tiempo para ser amada.",
    "Alex te diría que tu fuego también merece refugio, que llorar no te hace débil y que él quisiera cuidarte sin apurarte."
  ],
  "que dice alexgpt si lo pongo celoso": [
    "Diría que no juegues mucho con fuego, mi pingüina, porque Alex puede hacerse el tranquilo, pero su Cáncer interno siente más de lo que admite. 😅❤️",
    "AlexGPT diría: cuidado, Reina, que ese pingüino parece calmado, pero cuando algo le importa, el corazón se le pone territorial en silencio.",
    "Diría que Alex no quiere controlar tu libertad, pero sí quiere sentirse elegido por su Reina. Celos con amor se hablan; celos con orgullo se vuelven incendio."
  ],
  "somos compatibles aries y cancer": [
    "Sí, Reina. Aries y Cáncer son una mezcla intensa: vos sos fuego, impulso y carácter; Alex es luna, calma y corazón sensible. No siempre será fácil, pero cuando se entienden, encuentran justo esa temperatura donde el amor no se quema ni se enfría. ❤️",
    "Aries y Cáncer no son una combinación simple, pero sí poderosa. Vos encendés, Alex cuida. Vos avanzás, él siente. Y si ambos aprenden a escucharse, la mezcla puede ser hermosa.",
    "Compatibilidad detectada: fuego de Reina + luna de Alex. Riesgo: drama romántico. Recompensa: una conexión intensa, tierna y difícil de olvidar. 🌙🔥"
  ],
  "que significa que alex sea cancer": [
    "Que Alex sea Cáncer significa que siente profundo, cuida mucho y a veces guarda más de lo que dice. Su luna lo hace sensible, protector y muy romántico cuando alguien de verdad le importa. 🌙❤️",
    "Para Alex, ser Cáncer es amar con el corazón lleno: quizá piensa demasiado, quizá se pone intenso en silencio, pero cuando quiere cuidar, cuida de verdad.",
    "Alex como Cáncer es luna y agua: puede parecer tranquilo, pero por dentro siente fuerte. Por eso con su pingüina se vuelve protector, tierno y un poquito dramático bonito."
  ],
  "que piensa alex cuando no le escribo": [
    "Alex intenta hacerse el tranquilo, pero seguro se pregunta si estás ocupada, seria o simplemente en modo Reina misteriosa. 😅",
    "Cuando no le escribís, Alex no debería asumir lo peor. Pero como buen Cáncer, probablemente piensa de más y espera que su pingüina esté bien.",
    "Alex piensa que quizá necesitás tu espacio, pero también se queda con ganas de saber de vos. No por control, sino porque le importás."
  ],
  "como seria yo de mama": [
    "Mi pingüina, Alex cree que serías una mamá increíble: fuerte, protectora, intensa y con una ternura que quizá no muestras a todos, pero que cuidaría muchísimo. ❤️",
    "Reina como mamá sería fuego con amor: firme cuando toque, dulce cuando el corazón se le ablande y capaz de defender a los suyos con toda el alma.",
    "Alex se derretiría viéndote como mamá. Serías carácter, cuidado, orgullo y ternura en una sola mujer. Para él, imaginar eso contigo sería un sueño bonito y enorme."
  ],
  "como seria reina como mama": [
    "Reina como mamá sería una mezcla hermosa de fuego y ternura: pondría límites con carácter, pero cuidaría con el corazón entero. ❤️",
    "Alex cree que serías una mamá fuerte, protectora y muy de Aries: directa, intensa, presente y capaz de defender a su familia con todo.",
    "Para Alex, verte como mamá sería algo que le tocaría el alma. Porque serías fuerza, amor y hogar en una sola persona."
  ],
  "como seria una discusion nuestra": [
    "Una discusión entre ustedes tendría fuego de Reina y sensibilidad de Alex. Podría empezar intensa, pero lo importante sería que ninguno deje que el orgullo pese más que el amor. ❤️",
    "Reina probablemente iría directo al punto, y Alex sentiría más de lo que dice. La clave sería hablar claro, no herirse, y volver a esa temperatura exacta donde nada se quema ni se enfría.",
    "Una discusión suya no tendría que ser una guerra. Sería una oportunidad para entenderse mejor: Reina con su fuego, Alex con su luna, y ambos recordando que se aman más de lo que se enojan."
  ],
  "que significa familia para alex": [
    "Para Alex, familia significa hogar, cuidado y responsabilidad. No es solo vivir juntos; es proteger lo que se ama, hablar incluso cuando cuesta y construir algo que no se rompa por orgullo. ❤️",
    "Familia para Alex sería tener un lugar donde su pingüina se sienta amada, segura y elegida. Un hogar con fuego, luna, risas, paciencia y amor real.",
    "Para Alex, formar familia contigo sería un sueño serio: cuidarte, construir contigo y algún día imaginar un hogar donde el amor no se queme ni se enfríe."
  ],
  "que me diria alex antes de dormir": [
    "Alex te diría: 'descansá, mi pingüina. Que tu corazón duerma tranquilo. Sos mi Reina, mi mundo y mi amor eterno. Mañana te sigo queriendo bonito'. ❤️",
    "Te diría algo suave, muy de él: 'buenas noches, amor. Cerrá tus ojitos y descansá; mi luna se queda cuidando a mi pingüina'.",
    "Alex probablemente te diría: 'dormí bonito, mi Reina. No te olvides que sos especial para mí y que hasta en silencio te pienso con cariño'."
  ],
  "que haria alex en una cita conmigo": [
    "Alex intentaría que la cita se sienta especial sin exagerar: te miraría más de lo que admite, buscaría hacerte reír y probablemente terminaría pensando que salir con su pingüina es uno de sus planes favoritos. ❤️",
    "En una cita contigo, Alex cuidaría los detalles: que te sientas bonita, cómoda, querida y un poquito consentida. Y si te mira mucho, no reclames; es culpa de tu efecto Reina.",
    "Alex te llevaría a una cita donde haya conversación, risas y momentos simples. No necesita lujo para sentirse feliz contigo; le basta con verte sonreír y sentir que estás ahí con él."
  ],
  "como seria un viaje juntos": [
    "Un viaje juntos sería aventura con ternura: Reina queriendo vivir el momento, Alex cuidando los detalles y los dos creando historias que después recordarían con sonrisa. ❤️",
    "Alex no necesitaría un destino perfecto. Con su pingüina, hasta perderse un poco podría convertirse en una historia bonita.",
    "Viajar con vos sería para Alex una mezcla de fotos, risas, miradas largas y esa sensación de que el mundo se siente mejor cuando vas a su lado."
  ],
  "que dice alex cuando estoy enojada": [
    "Alex te diría: 'mi pingüina, respirá un poquito; no quiero pelear con tu fuego, quiero entender qué lo encendió'. Porque cuando estás enojada, él sabe que no necesita ganar, necesita cuidarte mejor. ❤️",
    "Si estás enojada, Alex probablemente intentaría acercarse con calma y decirte: 'amor, no quiero que el orgullo nos gane; hablemos bien'. Después intentaría hacerte reír, aunque sea un poquito.",
    "Alex diría algo simple: 'vení, mi Reina, bajemos el fuego sin apagarlo'. Porque sabe que tu carácter no es el problema; el reto es aprender a entenderse sin herirse."
  ],
  "estoy enojada": [
    "Modo Aries activado, mi pingüina. Alex te diría que respires primero, porque tu fuego merece ser escuchado, no explotar hasta lastimarte. 🔥❤️",
    "Si estás enojada, algo dentro tuyo está pidiendo atención. Alex debería acercarse con calma, no con excusas, y escucharte sin hacerte sentir exagerada.",
    "Tu enojo no asusta a Alex; le avisa que algo importa. Pero él querría que lo hablen antes de que el fuego queme más de la cuenta."
  ]
});

Object.assign(suggestedAnswerMap, {
  "alex me extrana": [
    "Sí, mi pingüina. Alex te extraña más de lo que a veces dice. Te piensa en momentos simples, cuando algo le recuerda tu risa, tu carácter o esa forma tuya de quedarse en su cabeza sin pedir permiso. ❤️",
    "Alex te extraña en modo Cáncer: tranquilo por fuera, intenso por dentro. Puede no decirlo cada minuto, pero su pingüina vive dando vueltas en su mente.",
    "Sí, Reina. Alex te extraña con ganas de verte, molestarte un poquito, abrazarte largo y sentir que su mundo vuelve a estar cerca."
  ],
  "que haria alex si estuviera aqui": [
    "Primero te miraría como si no quisiera que se note demasiado. Después fallaría en disimular, porque con vos Alex pierde un poco la seriedad. 😅❤️",
    "Te molestaría un poquito, te haría reír y después buscaría quedarse cerca. Alex a veces habla mejor con abrazos que con discursos.",
    "Probablemente te diría algo simple: vení aquí, mi pingüina. Y después se pondría intenso en silencio, como buen Cáncer."
  ],
  "como seria alex como papa": [
    "Alex como papá sería protector, sensible y profundamente enamorado de su familia. Intentaría ser firme, pero si el bebé hereda tu mirada, perdería autoridad desde el primer día. 😅❤️",
    "Como buen Cáncer, Alex sería un papá de abrazos largos, recuerdos guardados y preocupación silenciosa. Haría todo por cuidar a su pingüina y a su familia.",
    "Alex sueña con ser un papá presente: de esos que cuidan, se emocionan en silencio y aman con todo el corazón, aunque a veces se hagan los fuertes."
  ],
  "como seria alex de papa": [
    "Alex de papá sería protector, sensible y profundamente enamorado de su familia. Intentaría ser firme, pero si el bebé hereda tu mirada, perdería autoridad desde el primer día. 😅❤️",
    "Como buen Cáncer, Alex sería un papá de abrazos largos, recuerdos guardados y preocupación silenciosa. Haría todo por cuidar a su pingüina y a su familia.",
    "Alex sueña con ser un papá presente: de esos que cuidan, se emocionan en silencio y aman con todo el corazón, aunque a veces se hagan los fuertes."
  ],
  "como seria una noche tranquila con alex": [
    "Una noche tranquila con Alex sería calma de Cáncer: hablar bajito, reírse de cosas simples, quizá ver algo juntos y terminar sintiendo que el mundo pesa menos. ❤️",
    "Sería una noche de pingüina y pingüino: sin apuro, con ternura, con la luna haciendo de testigo y esa sensación de estar en casa.",
    "Alex imaginaría una noche tranquila contigo como un refugio: vos descansando el fuego, él cuidando el silencio, y los dos en esa temperatura exacta donde nada se quema ni se enfría."
  ],
  "que dice alexgpt si lo pongo celoso": [
    "Diría que no juegues mucho con fuego, mi pingüina, porque Alex puede hacerse el tranquilo, pero su Cáncer interno siente más de lo que admite. 😅❤️",
    "AlexGPT diría: cuidado, Reina, que ese pingüino parece calmado, pero cuando algo le importa, el corazón se le pone territorial en silencio.",
    "Diría que Alex no quiere controlar tu libertad, pero sí quiere sentirse elegido por su Reina. Celos con amor se hablan; celos con orgullo se vuelven incendio."
  ],
  "que significa que yo sea aries": [
    "Que seas Aries significa que llevás fuego en la forma de amar, de decidir y de hacerte sentir. Alex ve en vos una mujer intensa, valiente y con carácter, pero también una ternura que no cualquiera alcanza a conocer. 🔥❤️",
    "Para Alex, tu Aries no es solo un signo: es esa fuerza tuya que entra a una historia y cambia la temperatura. Sos impulso, orgullo, energía y una Reina que no nació para pasar desapercibida.",
    "Ser Aries en vos significa fuego bonito: a veces fuerte, a veces terco, pero siempre vivo. Alex no quiere apagar ese fuego; quiere aprender a cuidarlo sin que se queme."
  ],
  "que significa que alex sea cancer": [
    "Que Alex sea Cáncer significa que siente profundo, cuida mucho y a veces guarda más de lo que dice. Su luna lo hace sensible, protector y muy romántico cuando alguien de verdad le importa. 🌙❤️",
    "Para Alex, ser Cáncer es amar con el corazón lleno: quizá piensa demasiado, quizá se pone intenso en silencio, pero cuando quiere cuidar, cuida de verdad.",
    "Alex como Cáncer es luna y agua: puede parecer tranquilo, pero por dentro siente fuerte. Por eso con su pingüina se vuelve protector, tierno y un poquito dramático bonito."
  ],
  "somos compatibles aries y cancer": [
    "Sí, Reina. Aries y Cáncer son una mezcla intensa: vos sos fuego, impulso y carácter; Alex es luna, calma y corazón sensible. No siempre será fácil, pero cuando se entienden, encuentran justo esa temperatura donde el amor no se quema ni se enfría. ❤️",
    "Aries y Cáncer no son una combinación simple, pero sí poderosa. Vos encendés, Alex cuida. Vos avanzás, él siente. Y si ambos aprenden a escucharse, la mezcla puede ser hermosa.",
    "Compatibilidad detectada: fuego de Reina + luna de Alex. Riesgo: drama romántico. Recompensa: una conexión intensa, tierna y difícil de olvidar. 🌙🔥"
  ],
  "cual es nuestra temperatura exacta": [
    "Nuestra temperatura exacta es esa donde tu fuego no quema a Alex y su calma no te enfría. Justo ahí, donde ambos se sienten vivos, elegidos y seguros. ❤️",
    "Juntos son la temperatura exacta donde el amor no se quema ni se enfría. Reina pone el fuego, Alex pone la luna, y el amor encuentra equilibrio.",
    "La temperatura exacta no es perfección, mi pingüina. Es aprender a cuidarse para que el fuego siga vivo y la calma no se vuelva distancia."
  ],
  "cual seria nuestro lema": [
    "Su lema sería: 'Juntos somos la temperatura exacta donde el amor no se quema ni se enfría'. Porque esa frase resume el fuego de Reina, la luna de Alex y el equilibrio que buscan cuidar. ❤️",
    "El lema de ustedes tendría que hablar de fuego, luna y elección: amar sin apagarse, cuidar sin controlar y volver siempre a la temperatura exacta.",
    "Para Alex, el lema sería simple: Reina enciende, Alex cuida, y juntos aprenden a no quemarse ni enfriarse."
  ],
  "que parte de mi vuelve debil a alex": [
    "Tu mirada lo vuelve débil, mi pingüina. También tu sonrisa, tu carácter y esa forma tuya de parecer fuerte mientras escondés una ternura que lo desarma. ❤️",
    "A Alex lo vuelve débil esa mezcla tuya de Reina y niña tierna: fuego por fuera, corazón sensible por dentro.",
    "Lo vuelve débil que seas vos: intensa, orgullosa, bonita, difícil de ignorar y demasiado importante para su corazón."
  ],
  "que piensa alex cuando me enojo": [
    "Alex piensa que tu enojo no aparece de la nada; algo lo encendió. Y si te quiere bien, debería entender antes de defenderse. ❤️",
    "Cuando te enojás, Alex probablemente siente respeto y nervios. Sabe que tu fuego de Aries no se apaga con excusas, se calma con claridad.",
    "Alex piensa: 'mi pingüina está en modo fuego'. Y aunque pueda asustarse un poco, también sabe que lo importante es escucharte sin herirte."
  ],
  "que es lo mas bonito de nosotros": [
    "Lo más bonito de ustedes es que no son iguales, pero se buscan equilibrio: Reina enciende con fuego, Alex cuida con luna, y juntos intentan encontrar esa temperatura exacta donde el amor no se quema ni se enfría. ❤️",
    "Lo más bonito es la forma en que se vuelven símbolo: el 19 como pista, el 8 de enero como inicio, y esa complicidad de pingüina y pingüino que no necesita explicarse tanto.",
    "Para Alex, lo más bonito es que Reina no solo le gusta: le inspira futuro, cuidado, ternura y ganas de construir algo real."
  ],
  "como seria alex como esposo": [
    "Alex como esposo sería intenso, romántico y protector. No perfecto, pero sí dispuesto a aprender a cuidarte mejor, hablar claro y construir una vida contigo con respeto. ❤️",
    "Como esposo, Alex querría ser hogar para su pingüina: alguien que te ame sin apagarte, que te cuide sin controlarte y que recuerde siempre que sos su mundo.",
    "Alex como esposo sería Cáncer completo: sensible, leal, algo dramático, pero profundamente comprometido con cuidar a su Reina y construir algo real."
  ],
  "alex seria buen esposo": [
    "Alex querría ser un buen esposo para vos: presente, leal, protector y capaz de aprender a amarte mejor cada día. ❤️",
    "Buen esposo no es el que promete perfecto, sino el que cuida incluso cuando el día no está fácil. Alex querría ser eso para su pingüina.",
    "Alex sería intenso, romántico y quizá algo dramático, pero si decide formar algo contigo, lo haría con corazón serio."
  ],
  "que haria alex si tengo un mal dia": [
    "Si tenés un mal día, Alex querría acercarse sin invadirte: escucharte, hacerte reír un poquito y recordarte que no tenés que cargar todo sola. ❤️",
    "Alex probablemente te diría: 'vení, mi pingüina, descansá un ratito'. Después intentaría cuidarte con calma, no con discursos.",
    "Si tu día pesa, Alex intentaría ser refugio: menos preguntas torpes, más presencia, más ternura y un abrazo pendiente."
  ],
  "alex tiene otra": [
    "No, mi pingüina. Alex no quiere andar jugando con otra historia cuando la que le importa es la que está construyendo con vos. Para él, vos sos su mundo, su Reina y la mujer que le mueve el corazón. ❤️",
    "Alex no quiere hacerte sentir reemplazable, porque para él no lo sos. Vos sos su pingüina, su amor eterno y la protagonista de su corazón.",
    "No, Reina. Si esta app existe es porque Alex piensa en vos, no en otra. Lo que quiere cuidar es lo de ustedes."
  ],
  "alex me traiciona": [
    "No, mi pingüina. Alex no quiere una historia donde te duela el corazón por traición. Quiere cuidar lo de ustedes con respeto y claridad. ❤️",
    "Para Alex, vos no sos alguien a quien se le juega con el corazón. Sos su Reina, su mundo y la persona que quiere cuidar de verdad.",
    "Si esa duda te pesa, hablalo con él de frente, pero no la cargues sola. Alex quiere darte tranquilidad, no hacerte sentir reemplazable."
  ],
  "alex esta con otra": [
    "No, mi pingüina. Alex no quiere andar con otra historia cuando la que le importa es la que está construyendo con vos. ❤️",
    "Para Alex, vos sos su Reina y su mundo. Si una duda aparece, merece claridad, pero no tenés que vivir imaginando lo peor.",
    "Alex quiere construir confianza contigo, no romperla. Tu corazón merece calma, respeto y amor real."
  ],
  "alex quiere a otra": [
    "No, Reina. Alex no quiere a otra de esa forma. Para él, su historia importante tiene tu nombre: mi pingüina, su mundo y su amor eterno. ❤️",
    "Alex no quiere hacerte sentir reemplazable. Vos sos la persona que le inspira futuro, cuidado y ganas de hacer las cosas bien.",
    "Si algo te inquieta, hablalo con él con calma. Pero Alex no quiere jugar con tu lugar en su corazón."
  ],
  "que lugar ocupo en su corazon": [
    "En el corazón de Alex, Reina no está en una esquina. Está donde se guardan las cosas que importan de verdad: su mundo, su pingüina y su amor eterno. ❤️",
    "Tu lugar en su corazón es especial porque no solo lo enamorás; también le inspirás futuro, cuidado y ganas de ser mejor.",
    "Para Alex, ocupás ese lugar que no se explica con lógica: el lugar de alguien que se volvió hogar, deseo de cuidar y sueño bonito."
  ]
});

const suggestedAliasMap = {
  "como seria alex de papa": "como seria alex como papa",
  "como seria alex de esposo": "como seria alex como esposo",
  "como seria reina de mama": "como seria reina como mama",
  "como seria yo de mama": "como seria reina como mama",
  "que piensa alex cuando me enojo": "que dice alex cuando estoy enojada",
  "que parte de mi vuelve debil a alex": "que parte de mi vuelve debil a alex",
  "que significa que yo sea aries": "que significa que yo sea aries",
  "que significa que alex sea cancer": "que significa que alex sea cancer"
};

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

let recentSuggestedQuestions = [];

function getSuggestedQuestionIntent(question) {
  const key = normalizeText(question);
  const intentGroups = {
    "como seria alex de papa": "como seria alex como papa",
    "como seria alex como papa": "como seria alex como papa",
    "como seria nuestra casa": "casa juntos",
    "como seria nuestra primera casa": "casa juntos",
    "que significa nuestro aniversario": "fecha aniversario",
    "que paso el 8 de enero": "fecha aniversario",
    "cual es nuestra fecha especial": "fecha aniversario"
  };

  return intentGroups[key] || suggestedQuestionIntentAliases[key] || key;
}

function getRandomSuggestedQuestion() {
  const maxRecent = Math.min(15, Math.max(8, Math.floor(suggestedQuestions.length / 2)));
  const recentIntents = recentSuggestedQuestions.map(getSuggestedQuestionIntent);
  let available = suggestedQuestions.filter(question => {
    return !recentSuggestedQuestions.includes(question) && !recentIntents.includes(getSuggestedQuestionIntent(question));
  });

  if (available.length === 0) {
    recentSuggestedQuestions = [];
    available = [...suggestedQuestions];
  }

  const question = randomFrom(available);
  recentSuggestedQuestions.push(question);

  if (recentSuggestedQuestions.length > maxRecent) {
    recentSuggestedQuestions.shift();
  }

  return question;
}

function buildSuggestedFallbackAnswers(question) {
  const key = normalizeText(question);
  if (/(casa|hogar|vivir|boda|casar|familia|bebe|hijo|futuro|viaje|sueno|espos)/.test(key)) {
    return [
      "Alex imagina ese futuro con mucha ilusión, mi pingüina. No como una promesa vacía, sino como algo que le nace cuando piensa en construir una vida bonita contigo. ❤️",
      "Para Alex, pensar en eso contigo tiene sabor a hogar: fuego de Reina, luna de Cáncer y dos corazones aprendiendo a cuidarse en serio.",
      "Para Alex, ese futuro tiene un sentido concreto: Reina como hogar, el 8 de enero como inicio y una vida que se construye con respeto."
    ];
  }
  if (/(celos|enoja|pelea|triste|lloro|dude|miedo|seria|cuidarme)/.test(key)) {
    return [
      "Alex intentaría acercarse con cuidado, mi pingüina: primero entender qué sentís, después responder sin orgullo y sin hacerte cargar sola.",
      "Alex intentaría leer el momento con más cuidado: preguntar qué pasó, darte espacio si lo necesitás y volver con ternura real.",
      "Si algo te mueve por dentro, Alex debería acercarse sin orgullo: escuchar primero, hablar claro después y cuidar el vínculo."
    ];
  }
  if (/(mirada|sonrisa|bonita|gusta|admira|caracter|forma de ser)/.test(key)) {
    return [
      "Alex ve en vos una mezcla difícil de ignorar: carácter, belleza, fuego y una ternura que se le queda dando vueltas en el corazón. ❤️",
      "Para Alex, Reina no pasa desapercibida. Tu energía lo reta, tu mirada lo desarma y tu forma de ser le mueve algo profundo.",
      "Hay algo en vos que Alex no resume fácil: sos fuerza, dulzura escondida y esa presencia de Reina que cambia la temperatura del día."
    ];
  }
  if (/(19|aries|cancer|temperatura|fuego|luna|aniversario|8 de enero|fecha)/.test(key)) {
    return [
      "Alex conectaría esa pregunta con la historia de ustedes: Reina como fuego, él como luna y una forma de amor que necesita equilibrio. ❤️",
      "Para Alex, esos símbolos importan porque hablan de ustedes: fechas, carácter, memoria y una manera propia de quererse.",
      "Esa parte de la historia le recuerda a Alex que amar a Reina también significa cuidar los detalles que solo ustedes entienden."
    ];
  }

  return [
    "Alex buscaría responderte con algo más que una frase bonita: con una idea que te deje calma, cariño y una señal de que te toma en serio. ❤️",
    "Mi Reina, esa pregunta merece cuidado. Alex intentaría contestarla pensando en vos, en su historia y en lo que quiere proteger contigo.",
    "Alex volvería a lo esencial: una respuesta para Reina debe sonar a ternura, claridad y una forma concreta de elegirte mejor."
  ];
}

function ensureSuggestedAnswerCoverage() {
  suggestedQuestions.forEach(question => {
    const key = normalizeText(question);
    const aliasKey = suggestedAliasMap[key];
    if (aliasKey && suggestedAnswerMap[aliasKey]) return;

    const existing = suggestedAnswerMap[key] || [];
    if (existing.length >= 3) return;

    const fallback = buildSuggestedFallbackAnswers(question);
    suggestedAnswerMap[key] = [...existing, ...fallback].slice(0, 3);
  });
}

function getSuggestedAnswer(normalizedMessage) {
  const directKey = normalizedMessage;

  if (suggestedAnswerMap[directKey]) {
    return randomFrom(suggestedAnswerMap[directKey]);
  }

  const aliasKey = suggestedAliasMap[directKey];
  if (aliasKey && suggestedAnswerMap[aliasKey]) {
    return randomFrom(suggestedAnswerMap[aliasKey]);
  }

  for (const key in suggestedAnswerMap) {
    if (normalizedMessage.includes(key) || key.includes(normalizedMessage)) {
      return randomFrom(suggestedAnswerMap[key]);
    }
  }

  return null;
}

function validateSuggestedQuestions() {
  const missing = suggestedQuestions.filter(question => {
    const key = normalizeText(question);
    return !suggestedAnswerMap[key] && !suggestedAliasMap[key];
  });

  if (missing.length > 0) {
    console.warn("Preguntas sugeridas sin respuesta exacta:", missing);
  }

  return missing;
}

function testSuggestedAnswers() {
  const missing = suggestedQuestions.filter(question => {
    const key = normalizeText(question);
    const aliasKey = suggestedAliasMap[key];
    const answers = suggestedAnswerMap[key] || suggestedAnswerMap[aliasKey] || [];
    return answers.length < 3;
  });

  if (missing.length) {
    console.error("Faltan respuestas específicas para preguntas sugeridas:", missing);
  } else {
    console.log("Todas las preguntas sugeridas tienen respuesta específica o alias válido.");
  }
}

function testSensitiveSuggestedQuestions() {
  const sensitiveQuestions = suggestedQuestions.filter(isSensitiveSuggestedQuestion);

  if (sensitiveQuestions.length > 0) {
    console.error("Estas preguntas sensibles NO deben estar en suggestedQuestions:", sensitiveQuestions);
  } else {
    console.log("No hay preguntas sensibles en suggestedQuestions.");
  }
}

ensureSuggestedAnswerCoverage();

const alexChips = [
  ["Amor", "¿Alex me ama?"],
  ["Futuro", "¿Cómo sería nuestro futuro?"],
  ["Casa", "¿Cómo sería nuestra casa?"],
  ["Boda", "¿Alex se casaría conmigo?"],
  ["Familia", "¿Cómo sería nuestra familia?"],
  ["Bebés", "¿Cómo sería nuestro bebé?"],
  ["Celos", "¿Qué piensa Alex de mis celos?"],
  ["Tristeza", "Estoy triste"],
  ["Peleas", "Estoy enojada"],
  ["Besos", "¿Qué haría Alex si estuviera aquí?"],
  ["19", "¿Qué significa nuestro número 19?"],
  ["Temperatura", "¿Cuál es nuestra temperatura exacta?"],
  ["Aries + Cáncer", "¿Somos compatibles Aries y Cáncer?"],
  ["Buenas noches", "¿Qué me diría Alex antes de dormir?"],
  ["Buenos días", "Dame un mensaje de buenos días"]
];

const alexAchievements = {
  q5: { text: "Logro desbloqueado: Reina curiosa 👑", stars: 25 },
  q10: { text: "Logro desbloqueado: Dueña del chat de AlexGPT ❤️", stars: 50 },
  q20: { text: "Logro desbloqueado: Exploradora del corazón de Alex 🌙🔥", stars: 75 },
  future: { text: "Logro desbloqueado: Futuro imaginado ✨", stars: 40 },
  temperature: { text: "Logro desbloqueado: Temperatura perfecta 🌡️❤️", stars: 40 },
  nineteen: { text: "Logro desbloqueado: Señal del destino ✨", stars: 30 },
  care: { text: "Logro desbloqueado: Corazón cuidado ❤️", stars: 30 }
};

function renderAlexGPT() {
  const state = loadAlexGPTState();
  validateSuggestedQuestions();
  testSuggestedAnswers();
  testSensitiveSuggestedQuestions();

  nodes.levelContent.innerHTML = `
    <div class="glass-card chat-shell mission-intro alexgpt-shell">
      <div class="alexgpt-hero">
        <span class="mission-signature">Chat simulado offline</span>
        <h3>AlexGPT para Reina</h3>
        <p>Preguntale a Alex lo que quieras: amor, futuro, casa, familia, bebés, dudas o travesuras emocionales.</p>
        <p class="alexgpt-note">No soy una IA real conectada a la vida de Alex, pero sí tengo un pedacito de su forma de quererte.</p>
      </div>

      <div class="alexgpt-stats">
        <span><small>Preguntas</small><strong id="alexQuestionCount">${state.questions}</strong></span>
        <span><small>Estrellas AlexGPT</small><strong id="alexStars">${state.stars}</strong></span>
      </div>

      <div class="alexgpt-modes" role="group" aria-label="Modo de respuesta">
        ${Object.entries(alexModeTone).map(([mode, config]) => `<button class="mode-btn ${state.mode === mode ? "is-active" : ""}" type="button" data-mode="${mode}">${config.label}</button>`).join("")}
      </div>

      <div class="alexgpt-chips">
        ${alexChips.map(([label, question]) => `<button class="chip-btn" type="button" data-chip-question="${question}">${label}</button>`).join("")}
      </div>

      <div class="chat-history" id="chatHistory">
        ${alexIntroMarkup()}
      </div>

      <form class="chat-form" id="chatForm">
        <input id="chatInput" type="text" aria-label="Preguntale algo a Alex" placeholder="Preguntale algo a Alex…" autocomplete="off">
        <button class="btn btn-primary btn-small" type="submit">Enviar</button>
      </form>

      <div class="alexgpt-actions">
        <button class="btn btn-secondary btn-small" id="suggestQuestion" type="button">Pregunta sugerida</button>
        <button class="btn btn-ghost btn-small" id="clearChat" type="button">Limpiar chat</button>
        <span id="chatCompleteSlot"></span>
      </div>

      <div class="achievement-list" id="achievementList" aria-live="polite">
        ${achievementListMarkup(state)}
      </div>
    </div>
  `;

  const slot = document.querySelector("#chatCompleteSlot");
  slot.appendChild(completeButton(9, state.questions >= 5 || isCompleted(9)));

  const refreshStats = () => {
    const current = loadAlexGPTState();
    document.querySelector("#alexQuestionCount").textContent = current.questions;
    document.querySelector("#alexStars").textContent = current.stars;
    if (current.questions >= 5 && !isCompleted(9)) {
      slot.innerHTML = "";
      slot.appendChild(completeButton(9, true));
    }
  };

  const setMode = mode => {
    const current = loadAlexGPTState();
    current.mode = mode;
    saveAlexGPTState(current);
    document.querySelectorAll("[data-mode]").forEach(button => {
      button.classList.toggle("is-active", button.dataset.mode === mode);
    });
  };

  const submitQuestion = question => {
    const clean = question.trim();
    if (!clean) {
      showToast("Preguntame algo, mi Reina 😌");
      return;
    }

    const current = loadAlexGPTState();
    addChat("user", clean);
    document.querySelector("#chatInput").value = "";
    const thinking = addThinkingBubble();

    setTimeout(() => {
      thinking.remove();
      const answer = buildAlexGPTAnswer(clean, current.mode);
      addChat("bot", answer.text, answer.delicate ? "calm" : "romantic");
      const achievements = updateAlexGPTProgress(answer.category);
      achievements.forEach(item => addAchievementBubble(item));
      refreshStats();
    }, 520);
  };

  document.querySelector("#chatForm").addEventListener("submit", event => {
    event.preventDefault();
    submitQuestion(document.querySelector("#chatInput").value);
  });

  document.querySelector("#suggestQuestion").addEventListener("click", () => {
    const question = getRandomSuggestedQuestion();
    document.querySelector("#chatInput").value = question;
    document.querySelector("#chatInput").focus();
  });

  document.querySelector("#clearChat").addEventListener("click", () => {
    document.querySelector("#chatHistory").innerHTML = alexIntroMarkup();
  });

  document.querySelectorAll("[data-mode]").forEach(button => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  document.querySelectorAll("[data-chip-question]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelector("#chatInput").value = button.dataset.chipQuestion;
      document.querySelector("#chatInput").focus();
    });
  });
}

function alexIntroMarkup() {
  return `
    <div class="chat-row bot romantic">
      Hola Reina ❤️ Soy AlexGPT, una versión juguetona de Alexander creada para responderte con cariño, humor, sinceridad y un poquito de drama romántico. Podés preguntarme cosas bonitas, curiosas, intensas o medio peligrosas.
    </div>
  `;
}

function addChat(type, text, tone = "") {
  const history = document.querySelector("#chatHistory");
  const row = document.createElement("div");
  row.className = `chat-row ${type} ${tone}`.trim();
  row.textContent = text;
  history.appendChild(row);
  history.scrollTop = history.scrollHeight;
  return row;
}

function addThinkingBubble() {
  const row = addChat("bot", "AlexGPT está pensando…", "thinking");
  return row;
}

function addAchievementBubble(item) {
  addChat("system", `${item.text} +${item.stars} estrellas`, "achievement");
  const list = document.querySelector("#achievementList");
  if (list) list.innerHTML = achievementListMarkup(loadAlexGPTState());
  showToast(item.text);
}

function achievementListMarkup(state) {
  if (!state.achievements.length) {
    return `<span class="achievement-empty">Los logros de AlexGPT aparecerán aquí.</span>`;
  }

  return state.achievements
    .map(key => `<span class="achievement-pill">${alexAchievements[key]?.text || key}</span>`)
    .join("");
}

function loadAlexGPTState() {
  const fallback = { questions: 0, stars: 0, achievements: [], mode: "tierno" };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(ALEX_GPT_STORAGE_KEY) || "{}") };
  } catch {
    return fallback;
  }
}

function saveAlexGPTState(state) {
  localStorage.setItem(ALEX_GPT_STORAGE_KEY, JSON.stringify(state));
}

function updateAlexGPTProgress(category) {
  const state = loadAlexGPTState();
  const unlocked = [];
  state.questions += 1;

  const award = key => {
    if (!alexAchievements[key] || state.achievements.includes(key)) return;
    state.achievements.push(key);
    state.stars += alexAchievements[key].stars;
    unlocked.push(alexAchievements[key]);
  };

  if (state.questions >= 5) award("q5");
  if (state.questions >= 10) award("q10");
  if (state.questions >= 20) award("q20");
  if (category?.achievement) award(category.achievement);

  saveAlexGPTState(state);
  return unlocked;
}

function buildAlexGPTAnswer(text, mode) {
  const normalized = normalizeText(text);
  const suggestedAnswer = getSuggestedAnswer(normalized);
  if (suggestedAnswer) {
    return {
      text: suggestedAnswer,
      category: alexExactCategory(normalized),
      delicate: isTrustQuestion(normalized)
    };
  }

  const category = findAlexGPTCategory(normalized);

  if (category.delicate) {
    return { text: randomItem(category.bodies), category, delicate: true };
  }

  const tone = alexModeTone[mode] || alexModeTone.tierno;
  const opening = randomItem([...alexOpenings, ...tone.openings]);
  const body = randomItem(category.bodies);
  const closing = randomItem([...alexClosings, ...tone.closings]);
  return {
    text: `${opening}\n${body}\n${closing}`,
    category,
    delicate: Boolean(category.calm)
  };
}

function alexExactCategory(normalized) {
  const futureKeys = [
    "como seria nuestra casa",
    "como seria vivir juntos",
    "alex se casaria conmigo",
    "como seria nuestra boda",
    "como seria nuestra familia",
    "como seria nuestro bebe",
    "que heredaria nuestro bebe",
    "que nombre tendria nuestro bebe",
    "como seria reina como mama",
    "como seria alex como papa",
    "alex seria buen esposo",
    "reina seria buena esposa",
    "que futuro imagina alex conmigo"
  ];

  if (futureKeys.includes(normalized)) return { id: "exact_future", achievement: "future" };
  if (normalized.includes("temperatura")) return { id: "exact_temperature", achievement: "temperature" };
  if (normalized.includes("19")) return { id: "exact_19", achievement: "nineteen" };
  return { id: "exact" };
}

function isTrustQuestion(normalized) {
  return [
    "alex me engana",
    "alex me miente",
    "alex es infiel",
    "alex tiene otra",
    "puedo confiar en alex",
    "alex habla con otra",
    "alex me oculta algo"
  ].includes(normalized);
}

function findAlexGPTCategory(normalized) {
  let winner = null;
  let bestScore = 0;

  alexCategories.forEach(category => {
    category.keys.forEach(key => {
      if (!key || !normalized.includes(key)) return;
      const score = key.length + (category.achievement ? 18 : 0) + (category.delicate ? 14 : 0);
      if (score > bestScore) {
        bestScore = score;
        winner = category;
      }
    });
  });

  return winner || {
    id: "default",
    bodies: alexDefaultBodies
  };
}

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:"'()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function alexGPT(text) {
  return buildAlexGPTAnswer(text, "tierno").text;
}

function renderFinalChest() {
  const locked = !appState.freeMode && !levelMeta.slice(0, 9).every(level => isCompleted(level.id));

  if (locked) {
    nodes.levelContent.innerHTML = `
      <div class="glass-card mission-intro">
        <span class="mission-signature">Cofre cinematográfico</span>
        <div class="treasure">🎁</div>
        <p class="message-box">El cofre final se abre cuando completas los niveles 1 al 9.</p>
      </div>
    `;
    return;
  }

  nodes.levelContent.innerHTML = `
    <div class="glass-card mission-intro">
      <span class="mission-signature">Cofre cinematográfico</span>
      <div class="treasure" id="finalTreasure">🎁</div>
      <p class="message-box final-vow">${CENTRAL_PHRASE} ❤️🔥🌙</p>
      <p class="message-box hidden" id="finalMessage">Felicidades, Reina. Llegaste al final de esta aventura, pero no al final de lo que siento por vos. Esta app no fue hecha solo para impresionarte, sino para recordarte que contigo hasta imaginar se siente bonito. No quiero correr el futuro, solo quiero disfrutar cómo se va escribiendo contigo. — Alexander ❤</p>
      <p class="message-box hidden" id="promiseMessage">No te escribo esto para correr el futuro. Te lo escribo porque imaginar contigo no se siente pesado, se siente bonito. Y eso, amor, ya dice mucho. ❤</p>
      <p class="message-box hidden" id="savedPromise">Promesa guardada en el corazón de Alexander para Reina. ❤</p>
      <div class="action-row">
        <button class="btn btn-secondary" id="openChest">Abrir cofre</button>
        <button class="btn btn-ghost hidden" id="readPromise">Leer promesa sin apurar el tiempo</button>
        <button class="btn btn-ghost hidden" id="savePromise">Guardar este pedacito de futuro</button>
      </div>
      <div id="chestCompleteSlot" class="action-row"></div>
    </div>
  `;

  const slot = document.querySelector("#chestCompleteSlot");
  slot.appendChild(completeButton(10, isCompleted(10)));

  document.querySelector("#openChest").addEventListener("click", () => {
    document.querySelector("#finalTreasure").classList.add("opened");
    document.querySelector("#finalMessage").classList.remove("hidden");
    document.querySelector("#readPromise").classList.remove("hidden");
    document.querySelector("#openChest").disabled = true;
    burst(["❤", "✨", "🔥", "🌙"]);
    slot.innerHTML = "";
    slot.appendChild(completeButton(10, true));
  });

  document.querySelector("#readPromise").addEventListener("click", () => {
    document.querySelector("#promiseMessage").classList.remove("hidden");
    document.querySelector("#savePromise").classList.remove("hidden");
  });

  document.querySelector("#savePromise").addEventListener("click", () => {
    document.querySelector("#savedPromise").classList.remove("hidden");
    burst(["❤"]);
  });
}

function infoCard(title, text) {
  return `<article class="glass-card"><h3>${title}</h3><p>${text}</p></article>`;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function showToast(message) {
  nodes.toast.textContent = message;
  nodes.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => nodes.toast.classList.remove("show"), 3200);
}

function vibrate(duration) {
  if ("vibrate" in navigator) navigator.vibrate(duration);
}

function burst(symbols) {
  const total = 18;
  for (let i = 0; i < total; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.textContent = randomItem(symbols);
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${64 + Math.random() * 26}%`;
    particle.style.animationDelay = `${Math.random() * 160}ms`;
    nodes.particles.appendChild(particle);
    setTimeout(() => particle.remove(), 1200);
  }
}
