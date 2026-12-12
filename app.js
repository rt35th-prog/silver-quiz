const ALL = "전체 섞기";
const ROUND = 10;
const LIMIT = 15; // 초. index.html의 progress max와 같게 둔다.
const STORE = "silver-quiz-best";

const $ = (id) => document.getElementById(id);
let category, round, index, score, wrong, deadline, timer;

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 저장소를 쓸 수 없어도(사생활 보호 모드 등) 게임은 계속된다.
function loadBest() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
}
function saveBest(best) {
  try { localStorage.setItem(STORE, JSON.stringify(best)); } catch {}
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function show(screen) {
  for (const id of ["start", "quiz", "result"]) $(id).hidden = id !== screen;
  window.scrollTo(0, 0);
}

function showStart() {
  const best = loadBest();
  const names = [...new Set(QUESTIONS.map((q) => q.category)), ALL];
  $("categories").replaceChildren(...names.map((name) => {
    const button = el("button", "");
    button.type = "button";
    button.append(el("span", name), el("small", name in best ? `최고 ${best[name]}점` : "기록 없음"));
    button.onclick = () => start(name);
    return button;
  }));
  show("start");
}

function start(name) {
  category = name;
  const pool = name === ALL ? QUESTIONS : QUESTIONS.filter((q) => q.category === name);
  round = shuffle(pool).slice(0, ROUND);
  index = 0;
  score = 0;
  wrong = [];
  show("quiz");
  showQuestion();
}

function showQuestion() {
  const q = round[index];
  $("progress").textContent = `${index + 1} / ${round.length}`;
  $("question").textContent = q.question;
  $("feedback").replaceChildren();
  $("next").hidden = true;
  $("choices").replaceChildren(...shuffle(q.choices).map((choice) => {
    const button = el("button", choice);
    button.type = "button";
    button.onclick = () => answer(choice);
    return button;
  }));
  $("question").focus();
  // 남은 시간은 마감 시각으로 계산해야 탭이 뒤로 가도 어긋나지 않는다.
  deadline = Date.now() + LIMIT * 1000;
  timer = setInterval(tick, 200);
  tick();
}

function tick() {
  const left = Math.max(0, (deadline - Date.now()) / 1000);
  $("time").textContent = `⏱ ${Math.ceil(left)}초`;
  $("bar").value = left;
  if (left === 0) answer(null);
}

// choice가 null이면 시간 초과
function answer(choice) {
  clearInterval(timer);
  if (Date.now() >= deadline) choice = null;
  const q = round[index];
  const right = q.choices[q.answer];
  const ok = choice === right;
  if (ok) score++;
  else wrong.push(q);

  for (const button of $("choices").children) {
    const text = button.textContent;
    button.disabled = true;
    if (text === right) {
      button.className = "correct";
      button.textContent = `✔ ${text} (정답)`;
    } else if (text === choice) {
      button.className = "incorrect";
      button.textContent = `✘ ${text} (내 답)`;
    }
  }

  const title = ok ? "⭕ 정답!" : choice === null ? "⏰ 시간 초과" : "❌ 오답";
  $("feedback").replaceChildren(el("strong", title), el("p", `정답: ${right}`), el("p", q.explanation));
  $("next").textContent = index + 1 < round.length ? "다음" : "결과 보기";
  $("next").hidden = false;
  $("next").focus({ preventScroll: true });
}

function showResult() {
  const best = loadBest();
  best[category] = Math.max(score, Number(best[category]) || 0);
  saveBest(best);

  $("score").textContent = `${round.length}문제 중 ${score}개 정답`;
  $("best").textContent = `${category} 최고 점수: ${best[category]}점`;
  $("wrong").replaceChildren(
    el("h3", wrong.length ? "틀린 문제" : "모두 맞혔어요! 🎉"),
    ...wrong.map((q) => {
      const item = el("article", "");
      item.append(el("strong", q.question), el("p", `정답: ${q.choices[q.answer]}`), el("p", q.explanation));
      return item;
    })
  );
  show("result");
  $("score").focus();
}

$("next").onclick = () => {
  index++;
  if (index < round.length) showQuestion();
  else showResult();
};
$("again").onclick = showStart;

showStart();
