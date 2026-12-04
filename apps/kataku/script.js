(() => {
  const ROWS = 6,
    COLS = 5,
    language = document.documentElement.dataset.language || "en";
  const boardEl = document.getElementById("board"),
    keyboardEl = document.getElementById("keyboard"),
    statusEl = document.getElementById("gameStatus");
  const resultPanel = document.getElementById("resultPanel"),
    resultIcon = document.getElementById("resultIcon"),
    resultTitle = document.getElementById("resultTitle"),
    resultCopy = document.getElementById("resultCopy");
  const toast = document.getElementById("toast"),
    soundToggle = document.getElementById("soundToggle"),
    backToLanguage = document.getElementById("backToLanguage");
  let answer = "",
    row = 0,
    col = 0,
    guesses = [],
    finished = false,
    soundEnabled = true,
    toastTimer;
  const keyStatus = {},
    keyRows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const messages = {
    en: {
      ready: "A new word is waiting for you ☁",
      invalid: "That word is not in our little dictionary!",
      short: "You need five letters!",
      win: "You found it!",
      lose: "The word was",
      winCopy: (n) =>
        `Solved in ${n} ${n === 1 ? "try" : "tries"}. A little word magic!`,
      loseCopy: "A new word is just around the cloud.",
      again: "Choose language again",
      playing: "Your next guess, please ☁",
    },
    id: {
      ready: "Ada kata baru yang menunggumu ☁",
      invalid: "Kata itu belum ada di kamus kecil kami!",
      short: "Kamu perlu lima huruf!",
      win: "Kamu berhasil!",
      lose: "Kata yang benar adalah",
      winCopy: (n) => `Berhasil dalam ${n} percobaan. Hebat!`,
      loseCopy: "Coba lagi, kata baru sudah menunggu.",
      again: "Pilih bahasa lagi",
      playing: "Ayo tebak kata berikutnya ☁",
    },
  };
  const msg = messages[language];
  function playTone(kind) {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = playTone.ctx || (playTone.ctx = new AC());
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const notes =
        kind === "win"
          ? [523, 659, 784, 1046]
          : kind === "lose"
            ? [330, 247, 196]
            : kind === "reveal"
              ? [660, 784, 988, 1175, 1397]
              : kind === "click"
                ? [740]
                : [880, 1175];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = now + i * (kind === "click" ? 0 : 0.075);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(
          kind === "click" ? 0.045 : 0.055,
          start + 0.012,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          start + (kind === "click" ? 0.09 : 0.22),
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    } catch (_) {}
  }
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1600);
  }
  function chooseWord() {
    const list = WORD_BANK[language] || [];
    return list.length
      ? list[Math.floor(Math.random() * list.length)].toUpperCase()
      : language === "id"
        ? "BUNGA"
        : "APPLE";
  }
  function buildBoard() {
    boardEl.innerHTML = "";
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.setAttribute("role", "gridcell");
        tile.setAttribute(
          "aria-label",
          `${language === "id" ? "Baris" : "Row"} ${r + 1}, ${language === "id" ? "huruf" : "letter"} ${c + 1}`,
        );
        tile.dataset.row = r;
        tile.dataset.col = c;
        boardEl.appendChild(tile);
      }
  }
  function makeKey(label, extra, action) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `key ${extra}`.trim();
    b.textContent = label;
    b.dataset.key = label;
    b.setAttribute("aria-label", label === "⌫" ? "Backspace" : label);
    b.addEventListener("click", () => {
      playTone("click");
      action();
    });
    return b;
  }
  function buildKeyboard() {
    keyboardEl.innerHTML = "";
    keyRows.forEach((letters, i) => {
      const line = document.createElement("div");
      line.className = "key-row";
      if (i === 2)
        line.appendChild(
          makeKey(language === "id" ? "KIRIM" : "ENTER", "wide", submitGuess),
        );
      [...letters].forEach((ch) =>
        line.appendChild(makeKey(ch, "", () => addLetter(ch))),
      );
      if (i === 2) line.appendChild(makeKey("⌫", "wide", deleteLetter));
      keyboardEl.appendChild(line);
    });
  }
  function tileAt(r, c) {
    return boardEl.querySelector(`[data-row="${r}"][data-col="${c}"]`);
  }
  function paintInput() {
    for (let c = 0; c < COLS; c++) {
      const t = tileAt(row, c);
      t.textContent = guesses[row][c] || "";
      t.classList.toggle("filled", !!guesses[row][c]);
    }
  }
  function addLetter(ch) {
    if (finished || col >= COLS) return;
    guesses[row][col++] = ch;
    paintInput();
  }
  function deleteLetter() {
    if (finished || col <= 0) return;
    guesses[row][--col] = "";
    paintInput();
  }
  function evaluate(guess, target) {
    const result = Array(COLS).fill("absent"),
      remaining = target.split("");
    for (let i = 0; i < COLS; i++)
      if (guess[i] === target[i]) {
        result[i] = "correct";
        remaining[i] = null;
      }
    for (let i = 0; i < COLS; i++)
      if (result[i] !== "correct") {
        const found = remaining.indexOf(guess[i]);
        if (found !== -1) {
          result[i] = "present";
          remaining[found] = null;
        }
      }
    return result;
  }
  function paintKeyboard(letter, state) {
    const priority = { absent: 1, present: 2, correct: 3 };
    if (!keyStatus[letter] || priority[state] > priority[keyStatus[letter]])
      keyStatus[letter] = state;
    const b = [...keyboardEl.querySelectorAll(".key")].find(
      (el) => el.dataset.key === letter,
    );
    if (b) {
      b.classList.remove("correct", "present", "absent");
      b.classList.add(keyStatus[letter]);
    }
  }
  function reveal(r, guess, result) {
    result.forEach((state, i) =>
      setTimeout(() => {
        const t = tileAt(r, i);
        t.classList.add(state);
        paintKeyboard(guess[i], state);
      }, i * 100),
    );
    playTone("reveal");
  }
  function submitGuess() {
    if (finished) return;
    const guess = guesses[row].join("");
    if (guess.length !== COLS) {
      showToast(msg.short);
      return;
    }
    const dict = (WORD_BANK[language] || []).map((w) => w.toUpperCase());
    if (!dict.includes(guess) && guess !== answer) {
      showToast(msg.invalid);
      return;
    }
    const result = evaluate(guess, answer);
    reveal(row, guess, result);
    const won = guess === answer;
    if (won) {
      finished = true;
      setTimeout(() => finish(true), 650);
      return;
    }
    row++;
    col = 0;
    if (row >= ROWS) {
      finished = true;
      setTimeout(() => finish(false), 650);
    } else {
      guesses[row] = Array(COLS).fill("");
      statusEl.textContent = msg.playing;
    }
  }
  function finish(won) {
    resultPanel.hidden = false;
    keyboardEl.hidden = true;
    statusEl.textContent = won ? "✧ ✧ ✧" : "☁";
    resultIcon.textContent = won ? "✨" : "☁";
    resultTitle.textContent = won ? msg.win : msg.lose;
    resultCopy.textContent = won
      ? msg.winCopy(row + 1)
      : `${msg.lose} ${answer}. ${msg.loseCopy}`;
    backToLanguage.textContent = `${msg.again} ↗`;
    playTone(won ? "win" : "lose");
    backToLanguage.focus({ preventScroll: true });
  }
  function startGame() {
    answer = chooseWord();
    row = 0;
    col = 0;
    finished = false;
    guesses = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
    Object.keys(keyStatus).forEach((k) => delete keyStatus[k]);
    resultPanel.hidden = true;
    keyboardEl.hidden = false;
    statusEl.textContent = msg.ready;
    buildBoard();
    buildKeyboard();
  }
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    const label =
      language === "id"
        ? soundEnabled
          ? "Suara aktif"
          : "Suara mati"
        : soundEnabled
          ? "Sound on"
          : "Sound off";
    soundToggle.innerHTML = `♪ <span>${label}</span>`;
    soundToggle.setAttribute(
      "aria-label",
      soundEnabled
        ? language === "id"
          ? "Matikan suara"
          : "Mute sound"
        : language === "id"
          ? "Aktifkan suara"
          : "Enable sound",
    );
    if (soundEnabled) playTone("click");
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || finished) return;
    if (/^[a-zA-Z]$/.test(e.key)) addLetter(e.key.toUpperCase());
    else if (e.key === "Backspace") {
      e.preventDefault();
      deleteLetter();
    } else if (e.key === "Enter") submitGuess();
  });
  startGame();
})();
