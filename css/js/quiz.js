let quizList = [];
let quizIndex = 0;
let quizScore = 0;
let quizLocked = false;

function startQuiz(category) {
  quizList = category
    ? quizQuestions.filter(q=>q.category===category)
    : [...quizQuestions];

  quizList = [...quizList].sort(()=>Math.random()-.5);

  quizIndex = 0;
  quizScore = 0;
  quizLocked = false;

  document.getElementById("quizMenu").classList.add("hidden");
  document.getElementById("quizResult").classList.add("hidden");
  document.getElementById("quizArena").classList.remove("hidden");

  renderQuestion();
  window.scrollTo({top:0,behavior:"smooth"});
}

function renderQuestion() {
  const q = quizList[quizIndex];
  quizLocked = false;

  document.getElementById("quizCounter").textContent =
    `QUESTION ${quizIndex+1}/${quizList.length}`;

  document.getElementById("quizScore").textContent =
    "⚡ " + quizScore + " XP";

  document.getElementById("quizProgress").style.width =
    (quizIndex/quizList.length*100) + "%";

  document.getElementById("questionText").textContent = q.question;
  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("nextQuestion").classList.add("hidden");

  document.getElementById("answerGrid").innerHTML =
    q.answers.map((answer,index)=>`
      <button class="answer-option" onclick="answerQuiz(${index})">
        <b>${String.fromCharCode(65+index)}.</b> ${answer}
      </button>
    `).join("");
}

function answerQuiz(index) {
  if(quizLocked) return;
  quizLocked = true;

  const q = quizList[quizIndex];
  const buttons = document.querySelectorAll(".answer-option");
  const correct = index===q.correct;

  buttons.forEach((button,i)=>{
    button.disabled = true;
    if(i===q.correct) button.classList.add("correct");
    else if(i===index) button.classList.add("wrong");
  });

  if(correct) {
    quizScore += 10;
    document.getElementById("quizFeedback").textContent =
      "🎉 Benar! " + q.explanation;
    if(typeof confetti==="function") {
      confetti({particleCount:35,spread:50,origin:{y:.7}});
    }
  } else {
    document.getElementById("quizFeedback").textContent =
      "💡 Belum tepat. " + q.explanation;
  }

  document.getElementById("quizScore").textContent =
    "⚡ " + quizScore + " XP";

  document.getElementById("nextQuestion").classList.remove("hidden");
}

function nextQuizQuestion() {
  quizIndex++;

  if(quizIndex<quizList.length) {
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  document.getElementById("quizArena").classList.add("hidden");

  const result = document.getElementById("quizResult");
  result.classList.remove("hidden");

  const total = quizList.length;
  const correct = quizScore/10;

  result.innerHTML = `
    <div style="font-size:55px">🏆</div>
    <span class="eyebrow">CHALLENGE COMPLETED</span>
    <h2>Great Job!</h2>
    <div class="result-score">${correct}/${total}</div>
    <p>Kamu mendapatkan ${quizScore} poin dari ${total} pertanyaan.</p>
    <br>
    <button class="btn-primary" onclick="navigate('games')">Explore Games →</button>
    <button class="btn-outline" style="color:#183B67;border-color:#398FE8" onclick="startQuiz()">Play Again ↻</button>
    <br><br>
    <button class="btn-outline" style="color:#183B67;border-color:#398FE8" onclick="navigate('quiz')">Back to Quiz Arena</button>
  `;

  if(quizScore>0) awardXP(quizScore,"Quiz Arena");
  if(correct===total) {
    showToast("🌟 Perfect score! Semua jawaban benar!");
  }

  celebrate();
}
