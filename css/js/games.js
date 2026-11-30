/* =========================================
   KATA KITA V2.0 — GAME ENGINE
   5 Mini Games | XP | Timer | Difficulty
========================================= */

const GameEngine = {
  current: null,
  score: 0,
  xp: 0,
  time: 0,
  timer: null,
  difficulty: "easy",
  answered: 0,
  total: 0,
  claimed: new Set(),

  questions: [
    {
      q: "Apa kepanjangan dari GenRe?",
      a: ["Generasi Berencana", "Generasi Remaja", "Gerakan Remaja"],
      correct: 0,
      category: "GenRe"
    },
    {
      q: "Berapa jumlah fungsi keluarga?",
      a: ["6 fungsi", "8 fungsi", "10 fungsi"],
      correct: 1,
      category: "Keluarga"
    },
    {
      q: "Apa kepanjangan dari PUP?",
      a: ["Pendewasaan Usia Perkawinan", "Pendidikan Untuk Pemuda", "Program Usia Produktif"],
      correct: 0,
      category: "GenRe"
    },
    {
      q: "Triad KRR mencakup tiga risiko utama, yaitu...",
      a: [
        "Narkoba, tawuran, dan bullying",
        "Seksualitas, HIV/AIDS, dan Napza",
        "Stunting, anemia, dan obesitas"
      ],
      correct: 1,
      category: "Triad KRR"
    },
    {
      q: "Apa kepanjangan dari KRR?",
      a: [
        "Kesehatan Reproduksi Remaja",
        "Keluarga Remaja Regional",
        "Kegiatan Remaja Religius"
      ],
      correct: 0,
      category: "Triad KRR"
    },
    {
      q: "Apa tujuan utama program GenRe?",
      a: [
        "Mendorong remaja merencanakan masa depan",
        "Meningkatkan persaingan antarremaja",
        "Mengurangi kegiatan organisasi"
      ],
      correct: 0,
      category: "GenRe"
    },
    {
      q: "Keluarga merupakan lingkungan pertama untuk...",
      a: [
        "Membentuk karakter dan nilai kehidupan",
        "Menentukan pekerjaan seseorang",
        "Mengatur pergaulan semua orang"
      ],
      correct: 0,
      category: "Keluarga"
    },
    {
      q: "Apa arti pendewasaan usia perkawinan?",
      a: [
        "Menunda pendidikan",
        "Mempersiapkan kehidupan berkeluarga secara matang",
        "Menghindari tanggung jawab"
      ],
      correct: 1,
      category: "GenRe"
    }
  ],

  memory: [
    ["GenRe", "Generasi Berencana"],
    ["PUP", "Pendewasaan Usia Perkawinan"],
    ["KRR", "Kesehatan Reproduksi Remaja"],
    ["Napza", "Narkotika, Psikotropika, dan Zat Adiktif"],
    ["GATI", "Gerakan Ayah Teladan Indonesia"],
    ["PIK-R", "Pusat Informasi dan Konseling Remaja"]
  ],

  scramble: [
    { word: "GENRE", hint: "Generasi Berencana" },
    { word: "KELUARGA", hint: "Lingkungan pertama pembentukan karakter" },
    { word: "REMAJA", hint: "Masa transisi menuju dewasa" },
    { word: "KONSELING", hint: "Proses membantu seseorang menemukan solusi" },
    { word: "ANEMIA", hint: "Kondisi ketika tubuh kekurangan sel darah merah sehat" }
  ],

  settings: {
    easy: { time: 25, multiplier: 1 },
    medium: { time: 18, multiplier: 1.5 },
    hard: { time: 12, multiplier: 2 }
  }
};

/* ---------- UTILITIES ---------- */

function gameSound(type) {
  try {
    const AudioContext =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const frequencies = {
      correct: 660,
      wrong: 180,
      finish: 880,
      click: 420
    };

    oscillator.frequency.value = frequencies[type] || 420;
    oscillator.type = "sine";

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + 0.2
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.2);

    setTimeout(() => ctx.close(), 300);
  } catch (error) {
    console.warn("Audio tidak tersedia.");
  }
}

function gameToast(message) {
  if (typeof showToast === "function") {
    showToast(message);
  } else {
    console.log(message);
  }
}

function gameConfetti() {
  if (typeof confetti === "function") {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.65 }
    });
  }
}

function gameContainer() {
  return document.getElementById("gameStage");
}

function gameDifficulty() {
  return `
    <div class="game-difficulty">
      <span>Pilih tingkat kesulitan</span>
      <div class="difficulty-options">
        <button onclick="GameEngine.setDifficulty('easy')"
          class="${GameEngine.difficulty === "easy" ? "selected" : ""}">
          Easy
        </button>
        <button onclick="GameEngine.setDifficulty('medium')"
          class="${GameEngine.difficulty === "medium" ? "selected" : ""}">
          Medium
        </button>
        <button onclick="GameEngine.setDifficulty('hard')"
          class="${GameEngine.difficulty === "hard" ? "selected" : ""}">
          Hard
        </button>
      </div>
    </div>
  `;
}

function gameHeader(title, subtitle) {
  return `
    <div class="game-topbar">
      <button class="game-back" onclick="exitGame()">← Kembali</button>
      <span class="game-live">● LIVE GAME</span>
    </div>
    <div class="game-heading">
      <h2>${title}</h2>
      <p>${subtitle}</p>
    </div>
  `;
}

function gameHUD() {
  return `
    <div class="game-hud">
      <div class="hud-item">
        <small>SKOR</small>
        <strong id="gameScore">0</strong>
      </div>
      <div class="hud-item">
        <small>WAKTU</small>
        <strong id="gameTime">--</strong>
      </div>
      <div class="hud-item">
        <small>PROGRES</small>
        <strong id="gameProgress">0/0</strong>
      </div>
    </div>
  `;
}

function updateHUD() {
  const score = document.getElementById("gameScore");
  const time = document.getElementById("gameTime");
  const progress = document.getElementById("gameProgress");

  if (score) score.textContent = GameEngine.score;
  if (time) time.textContent = GameEngine.time;
  if (progress) {
    progress.textContent =
      `${GameEngine.answered}/${GameEngine.total}`;
  }
}

function startTimer(seconds, callback) {
  clearInterval(GameEngine.timer);
  GameEngine.time = seconds;
  updateHUD();

  GameEngine.timer = setInterval(() => {
    GameEngine.time--;
    updateHUD();

    if (GameEngine.time <= 0) {
      clearInterval(GameEngine.timer);
      callback();
    }
  }, 1000);
}

function resetGame(gameName, total) {
  clearInterval(GameEngine.timer);

  GameEngine.current = gameName;
  GameEngine.score = 0;
  GameEngine.xp = 0;
  GameEngine.answered = 0;
  GameEngine.total = total;
}

function addScore(points) {
  GameEngine.score += points;
  GameEngine.xp += points;
  updateHUD();
}

function finishGame(message = "Permainan selesai!") {
  clearInterval(GameEngine.timer);

  const key = GameEngine.current;

  // Satu kali klaim untuk setiap jenis game dalam sesi ini.
  const alreadyClaimed = GameEngine.claimed.has(key);

  if (!alreadyClaimed) {
    GameEngine.claimed.add(key);

    if (GameEngine.xp > 0) {
      if (typeof awardXP === "function") {
        awardXP(GameEngine.xp);
      }
    }
  }

  gameSound("finish");

  if (GameEngine.score > 0) {
    gameConfetti();
  }

  const stage = gameContainer();
  if (!stage) return;

  stage.innerHTML = `
    <div class="game-result-screen">
      <div class="result-icon">
        ${GameEngine.score > 0 ? "🏆" : "🎮"}
      </div>
      <h2>${message}</h2>
      <p>Kerja bagus! Kamu sudah menyelesaikan permainan.</p>

      <div class="result-stats">
        <div>
          <strong>${GameEngine.score}</strong>
          <small>Total Skor</small>
        </div>
        <div>
          <strong>${GameEngine.xp}</strong>
          <small>XP Didapat</small>
        </div>
        <div>
          <strong>${GameEngine.answered}</strong>
          <small>Progres</small>
        </div>
      </div>

      ${alreadyClaimed
        ? `<p class="game-note">XP untuk game ini sudah diklaim pada sesi ini.</p>`
        : `<p class="game-note">XP berhasil ditambahkan ke progresmu.</p>`
      }

      <button class="game-primary-btn" onclick="openGameMenu()">
        Main Lagi
      </button>
    </div>
  `;
}

function exitGame() {
  clearInterval(GameEngine.timer);
  openGameMenu();
}

/* ---------- DIFFICULTY ---------- */

GameEngine.setDifficulty = function (level) {
  if (!this.settings[level]) return;
  this.difficulty = level;
  gameSound("click");

  const stage = gameContainer();
  if (stage) {
    const buttons = stage.querySelectorAll(".difficulty-options button");
    buttons.forEach(button => {
      button.classList.toggle(
        "selected",
        button.textContent.toLowerCase() === level
      );
    });
  }
};

/* ---------- GAME MENU ---------- */

function openGameMenu() {
  clearInterval(GameEngine.timer);

  const stage = gameContainer();
  if (!stage) return;

  stage.innerHTML = `
    <div class="game-menu">
      ${gameHeader("Game Zone", "Belajar GenRe dengan cara yang lebih seru.")}

      ${gameDifficulty()}

      <div class="game-menu-grid">
        <button class="game-menu-card" onclick="startGame('spin')">
          <span>🎡</span>
          <strong>Spin & Answer</strong>
          <small>Putar tantangan dan jawab pertanyaan.</small>
        </button>

        <button class="game-menu-card" onclick="startGame('memory')">
          <span>🧠</span>
          <strong>Memory Match</strong>
          <small>Temukan pasangan istilah dan artinya.</small>
        </button>

        <button class="game-menu-card" onclick="startGame('truefalse')">
          <span>⚡</span>
          <strong>True or False</strong>
          <small>Uji pengetahuanmu dengan cepat.</small>
        </button>

        <button class="game-menu-card" onclick="startGame('scramble')">
          <span>🔤</span>
          <strong>Word Scramble</strong>
          <small>Susun huruf menjadi kata yang tepat.</small>
        </button>

        <button class="game-menu-card" onclick="startGame('match')">
          <span>🔗</span>
          <strong>Match It!</strong>
          <small>Hubungkan istilah dengan definisinya.</small>
        </button>
      </div>
    </div>
  `;
}

/* ---------- START GAME ---------- */

function startGame(name) {
  gameSound("click");

  const games = {
    spin: startSpinGame,
    memory: startMemoryGame,
    truefalse: startTrueFalseGame,
    scramble: startScrambleGame,
    match: startMatchGame
  };

  if (games[name]) games[name]();
}

/* ---------- 1. SPIN & ANSWER ---------- */

function startSpinGame() {
  resetGame("spin", 5);

  const stage = gameContainer();

  stage.innerHTML = `
    ${gameHeader("🎡 Spin & Answer", "Putar roda dan jawab tantangannya!")}
    ${gameHUD()}

    <div class="spin-area">
      <div class="spin-wheel" id="spinWheel">🎡</div>
      <button class="game-primary-btn" id="spinButton"
        onclick="spinChallenge()">
        PUTAR RODA
      </button>
      <div id="spinQuestion"></div>
    </div>
  `;

  updateHUD();
}

function spinChallenge() {
  const button = document.getElementById("spinButton");
  if (!button || button.disabled) return;

  button.disabled = true;

  const wheel = document.getElementById("spinWheel");
  wheel.classList.remove("spinning");
  void wheel.offsetWidth;
  wheel.classList.add("spinning");

  gameSound("click");

  setTimeout(() => {
    const available = GameEngine.questions.filter(
      q => !GameEngine.usedQuestions?.includes(q.q)
    );

    if (!GameEngine.usedQuestions) {
      GameEngine.usedQuestions = [];
    }

    const question =
      available[Math.floor(Math.random() * available.length)] ||
      GameEngine.questions[0];

    GameEngine.usedQuestions.push(question.q);

    const box = document.getElementById("spinQuestion");

    box.innerHTML = `
      <div class="game-question-card pop-in">
        <span class="question-label">${question.category}</span>
        <h3>${question.q}</h3>
        <div class="game-answer-list">
          ${question.a.map((answer, i) => `
            <button onclick="answerSpin(${i}, ${question.correct})">
              ${answer}
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }, 1100);
}

function answerSpin(choice, correct) {
  const box = document.getElementById("spinQuestion");
  if (!box || box.dataset.answered) return;

  box.dataset.answered = "true";
  GameEngine.answered++;

  if (choice === correct) {
    addScore(10 * GameEngine.settings[GameEngine.difficulty].multiplier);
    gameSound("correct");
    gameToast("Jawaban benar! +XP");
  } else {
    gameSound("wrong");
    gameToast("Belum tepat. Tetap semangat!");
  }

  updateHUD();

  setTimeout(() => {
    if (GameEngine.answered >= 5) {
      finishGame("Spin & Answer selesai!");
    } else {
      const button = document.getElementById("spinButton");
      if (button) button.disabled = false;
      box.innerHTML = `
        <p class="game-note">Tantangan ${GameEngine.answered}/5 selesai.</p>
      `;
    }
  }, 900);
}

/* ---------- 2. MEMORY MATCH ---------- */

function startMemoryGame() {
  resetGame("memory", GameEngine.memory.length);

  const cards = GameEngine.memory.flatMap((pair, i) => [
    { value: pair[0], pair: i },
    { value: pair[1], pair: i }
  ]);

  GameEngine.memoryCards = cards.sort(() => Math.random() - 0.5);
  GameEngine.flipped = [];
  GameEngine.matched = [];

  const stage = gameContainer();

  stage.innerHTML = `
    ${gameHeader("🧠 Memory Match", "Temukan pasangan istilah dan artinya.")}
    ${gameHUD()}

    <div class="memory-grid">
      ${GameEngine.memoryCards.map((card, i) => `
        <button class="memory-card" id="memory-${i}"
          onclick="flipMemoryCard(${i})">
          <span class="memory-front">?</span>
          <span class="memory-back">${card.value}</span>
        </button>
      `).join("")}
    </div>
  `;

  updateHUD();
}

function flipMemoryCard(index) {
  if (
    GameEngine.flipped.length >= 2 ||
    GameEngine.flipped.includes(index) ||
    GameEngine.matched.includes(index)
  ) return;

  const card = document.getElementById(`memory-${index}`);
  card.classList.add("flipped");

  GameEngine.flipped.push(index);
  gameSound("click");

  if (GameEngine.flipped.length === 2) {
    const [a, b] = GameEngine.flipped;
    const first = GameEngine.memoryCards[a];
    const second = GameEngine.memoryCards[b];

    if (first.pair === second.pair) {
      GameEngine.matched.push(a, b);
      GameEngine.answered++;

      addScore(10 * GameEngine.settings[GameEngine.difficulty].multiplier);

      document.getElementById(`memory-${a}`).classList.add("matched");
      document.getElementById(`memory-${b}`).classList.add("matched");

      GameEngine.flipped = [];
      gameSound("correct");

      if (GameEngine.matched.length === GameEngine.memoryCards.length) {
        setTimeout(() => finishGame("Memory Match berhasil!"), 500);
      }
    } else {
      gameSound("wrong");

      setTimeout(() => {
        document.getElementById(`memory-${a}`).classList.remove("flipped");
        document.getElementById(`memory-${b}`).classList.remove("flipped");
        GameEngine.flipped = [];
      }, 850);
    }
  }

  updateHUD();
}

/* ---------- 3. TRUE OR FALSE ---------- */

function startTrueFalseGame() {
  const questions = [...GameEngine.questions]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);

  resetGame("truefalse", questions.length);
  GameEngine.tfQuestions = questions;
  GameEngine.tfIndex = 0;

  renderTrueFalse();
}

function renderTrueFalse() {
  const stage = gameContainer();
  const index = GameEngine.tfIndex;
  const question = GameEngine.tfQuestions[index];

  if (!question) {
    finishGame("True or False selesai!");
    return;
  }

  const isTrue = Math.random() > 0.5;

  GameEngine.tfCurrent = {
    question,
    isTrue,
    statement: isTrue
      ? question.q
      : `Benarkah: ${question.a[(question.correct + 1) % 3]}?`
  };

  stage.innerHTML = `
    ${gameHeader("⚡ True or False", "Seberapa cepat kamu mengenali fakta?")}
    ${gameHUD()}

    <div class="truefalse-card pop-in">
      <span class="question-label">PERTANYAAN ${index + 1}/5</span>
      <h2>${GameEngine.tfCurrent.statement}</h2>

      <div class="truefalse-actions">
        <button class="tf-true" onclick="answerTrueFalse(true)">
          ✓ BENAR
        </button>
        <button class="tf-false" onclick="answerTrueFalse(false)">
          ✕ SALAH
        </button>
      </div>

      <div id="tfFeedback"></div>
    </div>
  `;

  updateHUD();
}

function answerTrueFalse(answer) {
  const current = GameEngine.tfCurrent;
  const correct = answer === current.isTrue;

  GameEngine.answered++;

  if (correct) {
    addScore(10 * GameEngine.settings[GameEngine.difficulty].multiplier);
    gameSound("correct");
  } else {
    gameSound("wrong");
  }

  const feedback = document.getElementById("tfFeedback");

  feedback.innerHTML = `
    <div class="answer-feedback ${correct ? "correct" : "wrong"}">
      ${correct ? "Benar! 🎉" : "Belum tepat! 💡"}
    </div>
  `;

  document.querySelectorAll(".truefalse-actions button").forEach(btn => {
    btn.disabled = true;
  });

  setTimeout(() => {
    GameEngine.tfIndex++;
    renderTrueFalse();
  }, 1000);
}

/* ---------- 4. WORD SCRAMBLE ---------- */

function startScrambleGame() {
  resetGame("scramble", GameEngine.scramble.length);

  GameEngine.scrambleWords = [...GameEngine.scramble]
    .sort(() => Math.random() - 0.5);

  GameEngine.scrambleIndex = 0;

  renderScramble();
}

function renderScramble() {
  const stage = gameContainer();
  const item = GameEngine.scrambleWords[GameEngine.scrambleIndex];

  if (!item) {
    finishGame("Word Scramble selesai!");
    return;
  }

  const scrambled = item.word.split("").sort(() => Math.random() - 0.5).join("");

  GameEngine.scrambleCurrent = item;

  stage.innerHTML = `
    ${gameHeader("🔤 Word Scramble", "Susun huruf menjadi kata yang tepat.")}
    ${gameHUD()}

    <div class="scramble-card pop-in">
      <span class="question-label">
        KATA ${GameEngine.scrambleIndex + 1}/5
      </span>

      <div class="scramble-letters">${scrambled.split("").join(" ")}</div>
      <p>${item.hint}</p>

      <input id="scrambleInput" class="game-input"
        placeholder="Ketik jawabanmu..." autocomplete="off"
        maxlength="20">

      <button class="game-primary-btn"
        onclick="checkScramble()">PERIKSA JAWABAN</button>

      <div id="scrambleFeedback"></div>
    </div>
  `;

  updateHUD();
}

function checkScramble() {
  const input = document.getElementById("scrambleInput");
  const feedback = document.getElementById("scrambleFeedback");

  if (!input || input.disabled) return;

  const answer = input.value.trim().toUpperCase();
  const correct = answer === GameEngine.scrambleCurrent.word;

  if (correct) {
    input.disabled = true;
    GameEngine.answered++;

    addScore(15 * GameEngine.settings[GameEngine.difficulty].multiplier);
    gameSound("correct");

    feedback.innerHTML = `
      <div class="answer-feedback correct">Tepat sekali! 🎉</div>
    `;

    setTimeout(() => {
      GameEngine.scrambleIndex++;
      renderScramble();
    }, 1000);
  } else {
    gameSound("wrong");

    feedback.innerHTML = `
      <div class="answer-feedback wrong">Coba lagi, kamu pasti bisa!</div>
    `;

    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
  }
}

/* ---------- 5. MATCH IT ---------- */

function startMatchGame() {
  resetGame("match", GameEngine.memory.length);

  const pairs = [...GameEngine.memory].sort(() => Math.random() - 0.5);

  GameEngine.matchPairs = pairs;
  GameEngine.matchSelected = null;
  GameEngine.matchDone = [];

  const definitions = pairs.map((pair, i) => ({
    value: pair[1],
    id: i
  })).sort(() => Math.random() - 0.5);

  GameEngine.matchDefinitions = definitions;

  renderMatch();
}

function renderMatch() {
  const stage = gameContainer();

  stage.innerHTML = `
    ${gameHeader("🔗 Match It!", "Hubungkan istilah dengan arti yang sesuai.")}
    ${gameHUD()}

    <div class="match-layout">
      <div class="match-column">
        <h3>ISTILAH</h3>
        ${GameEngine.matchPairs.map((pair, i) => `
          <button class="match-option" id="match-term-${i}"
            onclick="selectMatch('term', ${i})">
            ${pair[0]}
          </button>
        `).join("")}
      </div>

      <div class="match-column">
        <h3>ARTI</h3>
        ${GameEngine.matchDefinitions.map((item, i) => `
          <button class="match-option" id="match-def-${i}"
            onclick="selectMatch('def', ${i})">
            ${item.value}
          </button>
        `).join("")}
      </div>
    </div>

    <p class="game-note" id="matchFeedback">
      Pilih satu istilah, kemudian pilih artinya.
    </p>
  `;

  updateHUD();
}

function selectMatch(type, index) {
  const id = type === "term"
    ? index
    : GameEngine.matchDefinitions[index].id;

  if (GameEngine.matchDone.includes(id)) return;

  if (!GameEngine.matchSelected) {
    if (type !== "term") {
      gameToast("Pilih istilah terlebih dahulu.");
      return;
    }

    GameEngine.matchSelected = index;
    document.getElementById(`match-term-${index}`)
      .classList.add("selected");

    gameSound("click");
    return;
  }

  if (type !== "def") {
    GameEngine.matchSelected = null;
    renderMatch();
    return;
  }

  const selected = GameEngine.matchSelected;
  const correct = selected === id;

  const termButton = document.getElementById(`match-term-${selected}`);
  const defButton = document.getElementById(`match-def-${index}`);
  const feedback = document.getElementById("matchFeedback");

  if (correct) {
    GameEngine.matchDone.push(id);
    GameEngine.answered++;

    termButton.classList.add("matched");
    defButton.classList.add("matched");

    termButton.disabled = true;
    defButton.disabled = true;

    addScore(10 * GameEngine.settings[GameEngine.difficulty].multiplier);
    gameSound("correct");

    feedback.textContent = "Pasangan benar! 🎉";

    if (GameEngine.matchDone.length === GameEngine.matchPairs.length) {
      setTimeout(() => finishGame("Match It! berhasil!"), 700);
    }
  } else {
    gameSound("wrong");
    feedback.textContent = "Belum cocok, coba pasangan lainnya.";
    termButton.classList.add("shake");

    setTimeout(() => {
      termButton.classList.remove("shake");
    }, 500);
  }

  termButton.classList.remove("selected");
  GameEngine.matchSelected = null;
  updateHUD();
}

/* ---------- COMPATIBILITY ---------- */

// Bisa dipanggil dari tombol HTML lama.
function launchGame(name) {
  startGame(name);
}

// Buka menu game saat halaman pertama kali dimuat.
window.addEventListener("DOMContentLoaded", () => {
  const stage = gameContainer();
  if (stage && !stage.innerHTML.trim()) {
    openGameMenu();
  }
});
