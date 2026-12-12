// 문제 데이터 형식 점검: node check.js
const assert = require("node:assert");
const QUESTIONS = require("./questions.js");

const counts = {};
const seen = new Set();
for (const q of QUESTIONS) {
  const where = q.question;
  counts[q.category] = (counts[q.category] || 0) + 1;
  assert(q.question && !seen.has(q.question), `빈 문제 또는 중복: ${where}`);
  seen.add(q.question);
  assert(q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.every(Boolean), `보기 오류: ${where}`);
  assert([0, 1, 2, 3].includes(q.answer), `answer 오류: ${where}`);
  assert(q.explanation, `해설 없음: ${where}`);
}
assert.deepStrictEqual(counts, { "한국사": 50, "사회·시사": 50, "과학": 50, "문학·예술": 50, "세계지리": 50 });
console.log(`통과: ${QUESTIONS.length}문제`);
