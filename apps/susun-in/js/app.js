import { indonesiaWords } from "./words/indonesia.js";
import { englishWords } from "./words/english.js";
import { createGame } from "./game.js";
import { createTimer } from "./timer.js";
import { createSound } from "./sound.js";

const copy = {
  id: {
    heading: "Susun kata!",
    subheading: "Pilih huruf-hurufnya dan temukan kata yang tersembunyi.",
    timer: "WAKTU",
    meta: "Santai saja, nikmati permainannya.",
    answer: "JAWABANMU",
    letters: "PILIH HURUF",
    shuffle: "Urutannya sudah diacak",
    helper:
      "Pilih huruf di bawah. Ketuk kotak terisi untuk mengembalikan huruf.",
    reset: "Reset kata",
    next: "Kata berikutnya",
    ready: "Siap bermain? Yuk, susun kata!",
    wrong: "Hmm, sepertinya susunannya salah ...",
    success: "Yeay, berhasil! 🎉",
    count: (n) => `${n} huruf`,
  },
  en: {
    heading: "Unscramble the word!",
    subheading: "Pick the letters and discover the hidden word.",
    timer: "TIME",
    meta: "Take your time and enjoy the game.",
    answer: "YOUR ANSWER",
    letters: "CHOOSE LETTERS",
    shuffle: "Letters are shuffled",
    helper: "Choose a letter below. Tap a filled box to return it.",
    reset: "Reset word",
    next: "Next word",
    ready: "Ready to play? Let's build a word!",
    wrong: "Hmm, that doesn't look quite right ...",
    success: "Yay, you got it! 🎉",
    count: (n) => `${n} letters`,
  },
};

const el = (id) => document.getElementById(id);
const sound = createSound();
let language = "id";
let hasStarted = false;
let game;

const timer = createTimer((value) => {
  el("timer").textContent = value;
});

function updateCopy() {
  const t = copy[language];
  el("heading").textContent = t.heading;
  el("subheading").textContent = t.subheading;
  el("timer-label").textContent = t.timer;
  el("meta-copy").textContent = t.meta;
  el("answer-label").textContent = t.answer;
  el("letters-label").textContent = t.letters;
  el("shuffle-hint").textContent = t.shuffle;
  el("helper-text").textContent = t.helper;
  el("reset-label").textContent = t.reset;
  el("next-label").textContent = t.next;
  el("letter-count").textContent = t.count(game?.getState().answerLength ?? 0);
  el("lang-id").classList.toggle("active", language === "id");
  el("lang-en").classList.toggle("active", language === "en");
  el("lang-id").setAttribute("aria-pressed", String(language === "id"));
  el("lang-en").setAttribute("aria-pressed", String(language === "en"));
}

function render(state) {
  const slots = el("answer-slots");
  slots.replaceChildren();
  for (let i = 0; i < state.answerLength; i++) {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = `answer-slot${state.selected[i] ? " filled" : ""}`;
    slot.textContent = state.selected[i]?.char ?? "";
    slot.setAttribute(
      "aria-label",
      state.selected[i]
        ? `Hapus huruf ${state.selected[i].char} dari posisi ${i + 1}`
        : `Kotak kosong ${i + 1}`,
    );
    slot.disabled = !state.selected[i] || state.solved;
    slot.addEventListener("click", () => {
      sound.click();
      game.removeLetter(i);
      setFeedback("ready");
    });
    slots.append(slot);
  }

  const bank = el("letter-bank");
  bank.replaceChildren();
  state.letters.forEach((letter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "letter-button";
    button.textContent = letter.char;
    button.disabled = letter.used || state.solved;
    button.setAttribute("aria-label", `Pilih huruf ${letter.char}`);
    button.addEventListener("click", () => {
      sound.click();
      if (!hasStarted) {
        hasStarted = true;
        timer.start();
      }
      game.pickLetter(letter.id);
    });
    bank.append(button);
  });
  el("letter-count").textContent = copy[language].count(state.answerLength);
}

function setFeedback(type) {
  const box = el("feedback");
  box.classList.remove("success", "wrong");
  const messages = {
    ready: ["🌱", copy[language].ready],
    wrong: ["💭", copy[language].wrong],
    success: ["🎉", copy[language].success],
  };
  const [icon, message] = messages[type];
  el("feedback-icon").textContent = icon;
  el("feedback-text").textContent = message;
  if (type !== "ready") box.classList.add(type);
}

function celebrate() {
  const layer = el("confetti-layer");
  const colors = ["#889063", "#354024", "#FFE7BD", "#D9A66B", "#B8C49A"];
  for (let i = 0; i < 46; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    layer.append(piece);
    window.setTimeout(() => piece.remove(), 2500);
  }
}

function newWord() {
  sound.click();
  timer.reset();
  hasStarted = false;
  el("next-button").classList.add("hidden");
  setFeedback("ready");
  game.start();
}

game = createGame({
  getWords: () => (language === "id" ? indonesiaWords : englishWords),
  onChange: render,
  onSuccess: () => {
    timer.stop();
    sound.success();
    setFeedback("success");
    el("next-button").classList.remove("hidden");
    celebrate();
  },
  onWrong: () => setFeedback("wrong"),
});

el("lang-id").addEventListener("click", () => {
  if (language === "id") return;
  sound.click();
  language = "id";
  updateCopy();
  newWord();
});
el("lang-en").addEventListener("click", () => {
  if (language === "en") return;
  sound.click();
  language = "en";
  updateCopy();
  newWord();
});
el("reset-button").addEventListener("click", newWord);
el("next-button").addEventListener("click", newWord);

updateCopy();
game.start();
