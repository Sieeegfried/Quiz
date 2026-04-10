// 🔥 PUT YOUR FIREBASE CONFIG HERE
const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// JOIN
function join() {
  const name = document.getElementById("name").value;
  const room = document.getElementById("room").value;

  localStorage.setItem("name", name);
  localStorage.setItem("room", room);

  window.location.href = "quiz.html";
}

// HOST START
function startQuiz() {
  const code = Math.floor(1000 + Math.random() * 9000).toString();

  document.getElementById("code").innerText = "Code: " + code;

  db.collection("rooms").doc(code).set({
    startTime: Date.now(),
    active: true
  });
}

// QUIZ LOGIC
let current = 0;
let score = 0;
let startTime = Date.now();
let timer;

if (document.getElementById("question")) {
  loadQuestion();
}

function loadQuestion() {
  if (current >= questions.length) return endQuiz();

  let timeLeft = 30;
  document.getElementById("timer").innerText = "Time: " + timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").innerText = "Time: " + timeLeft;

    if (timeLeft === 0) {
      clearInterval(timer);
      nextQuestion();
    }
  }, 1000);

  const q = questions[current];
  document.getElementById("question").innerText = q.q;

  const optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";

  q.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.innerText = opt;
    btn.onclick = () => answer(opt);
    optionsDiv.appendChild(btn);
  });
}

function answer(selected) {
  clearInterval(timer);

  if (selected === questions[current].answer) {
    score++;
  }

  nextQuestion();
}

function nextQuestion() {
  current++;
  loadQuestion();
}

function endQuiz() {
  const totalTime = Date.now() - startTime;

  db.collection("results").add({
    name: localStorage.getItem("name"),
    score: score,
    time: totalTime
  });

  document.body.innerHTML = `
    <h1>Finished</h1>
    <h2>Score: ${score}</h2>
  `;
}