let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let memoryLocked = false;
let memoryMoves = 0;
let currentScramble = null;
let currentTrueFalse = 0;

function openGame(title,content) {
  const stage = document.getElementById("gameStage");
  stage.classList.remove("hidden");
  stage.innerHTML = `
    <button class="btn-outline" style="color:#183B67;border-color:#398FE8" onclick="closeGame()">← Back to Games</button>
    <h2 style="margin-top:20px">${title}</h2>
    ${content}
  `;
  stage.scrollIntoView({behavior:"smooth",block:"start"});
}

function closeGame() {
  document.getElementById("gameStage").classList.add("hidden");
}

/* SPIN */

function startSpin() {
  const challenges = [
    "Apa kepanjangan GenRe?",
    "Sebutkan tiga bagian Triad KRR!",
    "Ada berapa fungsi keluarga?",
    "Apa kepanjangan PUP?",
    "Apa arti NAPZA?"
  ];

  openGame("🎡 Spin & Answer",`
    <p>Putar roda dan dapatkan tantangan acak!</p>
    <div class="wheel" id="spinWheel">🎯</div>
    <button class="btn-primary" id="spinButton" onclick="spinWheel()">SPIN NOW!</button>
    <h3 id="spinResult" style="margin-top:20px"></h3>
    <button class="btn-outline hidden" id="spinReward" onclick="awardXP(10,'Spin & Answer')">Claim 10 XP</button>
  `);
}

function spinWheel() {
  const wheel = document.getElementById("spinWheel");
  const button = document.getElementById("spinButton");
  if(button.disabled) return;

  button.disabled = true;
  wheel.style.transition = "transform 3s cubic-bezier(.15,.8,.2,1)";
  wheel.style.transform = `rotate(${1800+Math.random()*720}deg)`;

  setTimeout(()=>{
    const challenges = [
      "Apa kepanjangan GenRe?",
      "Sebutkan tiga bagian Triad KRR!",
      "Ada berapa fungsi keluarga?",
      "Apa kepanjangan PUP?",
      "Apa arti NAPZA?"
    ];

    document.getElementById("spinResult").textContent =
      "🎯 " + challenges[Math.floor(Math.random()*challenges.length)];

    document.getElementById("spinReward").classList.remove("hidden");
    button.disabled = false;
    button.textContent = "SPIN AGAIN";
  },3000);
}

/* MEMORY */

function startMemory() {
  const symbols = ["🌱","💙","🏡","📚"];
  memoryCards = [...symbols,...symbols].sort(()=>Math.random()-.5);
  flippedCards = [];
  matchedPairs = 0;
  memoryMoves = 0;
  memoryLocked = false;

  openGame("🃏 Memory Match",`
    <p>Temukan empat pasangan kartu yang sama.</p>
    <p>Moves: <b id="memoryMoves">0</b></p>
    <div class="memory-grid" id="memoryGrid">
      ${memoryCards.map((card,index)=>`
        <button class="memory-card" data-index="${index}" onclick="flipMemory(${index})">?</button>
      `).join("")}
    </div>
    <p id="memoryStatus">Good luck!</p>
  `);
}

function flipMemory(index) {
  if(memoryLocked) return;

  const cards = document.querySelectorAll(".memory-card");
  const button = cards[index];

  if(button.classList.contains("flipped") ||
     button.classList.contains("matched")) return;

  button.textContent = memoryCards[index];
  button.classList.add("flipped");
  flippedCards.push(index);

  if(flippedCards.length===2) {
    memoryMoves++;
    document.getElementById("memoryMoves").textContent = memoryMoves;

    const [a,b] = flippedCards;

    if(memoryCards[a]===memoryCards[b]) {
      cards[a].classList.add("matched");
      cards[b].classList.add("matched");
      matchedPairs++;
      flippedCards = [];

      if(matchedPairs===4) {
        document.getElementById("memoryStatus").textContent =
          "🎉 Semua pasangan berhasil ditemukan!";

        const reward = document.createElement("button");
        reward.className = "btn-primary";
        reward.textContent = "Claim 20 XP";
        reward.onclick = ()=>{
          reward.disabled = true;
          awardXP(20,"Memory Match");
        };
        document.getElementById("gameStage").appendChild(reward);
        celebrate();
      }
    } else {
      memoryLocked = true;
      setTimeout(()=>{
        cards[a].textContent = "?";
        cards[b].textContent = "?";
        cards[a].classList.remove("flipped");
        cards[b].classList.remove("flipped");
        flippedCards = [];
        memoryLocked = false;
      },900);
    }
  }
}

/* TRUE OR FALSE */

const trueFalseQuestions = [
  {q:"GenRe merupakan singkatan dari Generasi Berencana.",a:true},
  {q:"Triad KRR terdiri dari dua risiko utama.",a:false},
  {q:"Fungsi keluarga berjumlah delapan.",a:true},
  {q:"PUP adalah Pendewasaan Usia Perkawinan.",a:true},
  {q:"NAPZA hanya mencakup narkotika.",a:false}
];

function startTrueFalse() {
  currentTrueFalse = 0;
  renderTrueFalse();
}

function renderTrueFalse() {
  if(currentTrueFalse>=trueFalseQuestions.length) {
    openGame("⚖️ True or False",`
      <h2>Challenge Complete!</h2>
      <p>Kamu telah menyelesaikan semua pernyataan.</p>
      <button class="btn-primary" onclick="awardXP(20,'True or False')">Claim 20 XP</button>
    `);
    return;
  }

  const q = trueFalseQuestions[currentTrueFalse];

  openGame("⚖️ True or False",`
    <p>QUESTION ${currentTrueFalse+1}/${trueFalseQuestions.length}</p>
    <h2>${q.q}</h2>
    <div class="answer-grid">
      <button class="answer-option" onclick="checkTrueFalse(true)">TRUE ✓</button>
      <button class="answer-option" onclick="checkTrueFalse(false)">FALSE ✕</button>
    </div>
    <p id="tfFeedback"></p>
  `);
}

function checkTrueFalse(answer) {
  const q = trueFalseQuestions[currentTrueFalse];
  const buttons = document.querySelectorAll("#gameStage .answer-option");
  buttons.forEach(b=>b.disabled=true);

  const correct = answer===q.a;
  document.getElementById("tfFeedback").textContent =
    correct ? "🎉 Benar!" : "💡 Belum tepat.";

  setTimeout(()=>{
    currentTrueFalse++;
    renderTrueFalse();
  },1100);
}

/* WORD SCRAMBLE */

let scrambleIndex = 0;

function startScramble() {
  scrambleIndex = 0;
  renderScramble();
}

function renderScramble() {
  if(scrambleIndex>=scrambleWords.length) {
    openGame("🔤 Word Scramble",`
      <h2>Awesome!</h2>
      <p>Semua kata berhasil kamu selesaikan.</p>
      <button class="btn-primary" onclick="awardXP(25,'Word Scramble')">Claim 25 XP</button>
    `);
    return;
  }

  currentScramble = scrambleWords[scrambleIndex];
  const scrambled = currentScramble.word.split("").sort(()=>Math.random()-.5).join("");

  openGame("🔤 Word Scramble",`
    <p>Susun huruf menjadi istilah yang benar.</p>
    <h2 style="letter-spacing:8px;color:#398FE8">${scrambled}</h2>
    <p>Hint: ${currentScramble.hint}</p>
    <input class="game-input" id="scrambleAnswer" placeholder="Ketik jawaban...">
    <br>
    <button class="btn-primary" onclick="checkScramble()">CHECK ANSWER</button>
    <p id="scrambleFeedback"></p>
  `);
}

function checkScramble() {
  const answer = document.getElementById("scrambleAnswer").value.trim().toUpperCase();
  if(answer===currentScramble.word) {
    document.getElementById("scrambleFeedback").textContent = "🎉 Benar!";
    setTimeout(()=>{
      scrambleIndex++;
      renderScramble();
    },1000);
  } else {
    document.getElementById("scrambleFeedback").textContent = "Coba lagi!";
  }
}

/* MATCH IT */

function startMatchIt() {
  const pairs = [
    ["PUP","Pendewasaan Usia Perkawinan"],
    ["GenRe","Generasi Berencana"],
    ["NAPZA","Narkotika, Psikotropika, Zat Adiktif"]
  ];

  const left = pairs.map(p=>p[0]).sort(()=>Math.random()-.5);
  const right = pairs.map(p=>p[1]).sort(()=>Math.random()-.5);

  openGame("🧩 Match It!",`
    <p>Pilih istilah di sebelah kiri dan pasangkan dengan arti yang benar.</p>
    <div class="answer-grid">
      <div id="matchLeft">
        ${left.map(v=>`<button class="answer-option" onclick="selectMatch('${v}')">${v}</button>`).join("")}
      </div>
      <div id="matchRight">
        ${right.map(v=>`<button class="answer-option" onclick="selectMatchRight(this,'${v}')">${v}</button>`).join("")}
      </div>
    </div>
    <p id="matchFeedback"></p>
  `);

  window.matchPairs = pairs;
  window.selectedMatch = null;
  window.matchCount = 0;
}

function selectMatch(value) {
  window.selectedMatch = value;
  document.querySelectorAll("#matchLeft button").forEach(b=>{
    b.classList.toggle("correct",b.textContent===value);
  });
}

function selectMatchRight(button,value) {
  if(!window.selectedMatch) {
    document.getElementById("matchFeedback").textContent =
      "Pilih istilah terlebih dahulu.";
    return;
  }

  const pair = window.matchPairs.find(p=>p[0]===window.selectedMatch);

  if(pair && pair[1]===value) {
    button.disabled = true;
    document.querySelectorAll("#matchLeft button").forEach(b=>{
      if(b.textContent===window.selectedMatch) b.disabled=true;
    });

    window.matchCount++;
    document.getElementById("matchFeedback").textContent = "🎉 Pasangan cocok!";
    window.selectedMatch = null;

    if(window.matchCount===3) {
      const reward = document.createElement("button");
      reward.className = "btn-primary";
      reward.textContent = "Claim 20 XP";
      reward.onclick = ()=>{
        reward.disabled = true;
        awardXP(20,"Match It");
      };
      document.getElementById("gameStage").appendChild(reward);
      celebrate();
    }
  } else {
    document.getElementById("matchFeedback").textContent = "Belum cocok. Coba lagi!";
  }
}
