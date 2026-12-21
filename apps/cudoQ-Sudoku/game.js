const $ = (id) => document.getElementById(id);
let size = 9,
  solution = [],
  puzzle = [],
  values = [],
  selected = -1,
  hints = 3,
  seconds = 0,
  lang = "id",
  timer = null,
  finished = false;
function shuffled(a) {
  return [...a].sort(() => Math.random() - 0.5);
}
function makePuzzle(n) {
  const box = Math.sqrt(n),
    bands = shuffled([...Array(box).keys()]);
  const rows = bands.flatMap((b) =>
    shuffled([...Array(box).keys()]).map((r) => b * box + r),
  );
  const stacks = shuffled([...Array(box).keys()]);
  const cols = stacks.flatMap((b) =>
    shuffled([...Array(box).keys()]).map((c) => b * box + c),
  );
  const symbols = shuffled([...Array(n).keys()].map((x) => x + 1));
  const base = (r, c) => (box * (r % box) + Math.floor(r / box) + c) % n;
  let solved = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) solved.push(symbols[base(rows[r], cols[c])]);
  if (Math.random() < 0.5) {
    let trans = [];
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) trans.push(solved[c * n + r]);
    solved = trans;
  }
  let givens = [...solved],
    holes =
      n === 9
        ? Math.floor(Math.random() * 5) + 57 //semakin besar angkanya, semakin banyak holes di game nya
        : Math.floor(Math.random() * 3) + 8;
  let positions = shuffled([...Array(n * n).keys()]);
  positions.slice(0, holes).forEach((i) => (givens[i] = 0));
  return { solution: solved, puzzle: givens };
}
const words = {
  id: {
    eyebrow: "INI ADALAH SUDOQU VERSI",
    headline: "Cudo<em>Q</em>",
    tag: "waktu hanya membantu mengetahui berapa lama kamu menikmati permainan ini.",
    level: "UKURAN PUZZLE",
    time: "WAKTU",
    hint: "Petunjuk",
    erase: "Hapus",
    reset: "Ulangi",
    side: "Sedikit-dikit, jadi? terisi.",
    sideText:
      "Isi setiap baris, kolom, dan kotak dengan angka yang tepat. Kamu pasti bisa!",
    rule: "Angka tidak boleh berulang dalam satu baris, kolom, atau kotak.",
    progress: "PROGRESMU",
    message: "Pilih kotak kosong untuk mulai ♡",
    modal: "Cara bermain Sudoku",
    got: "Mengerti!",
    win: "Hebat! Puzzle berhasil diselesaikan ✨",
    used: "Petunjuk tersisa",
    nohint: "Semua petunjuk sudah digunakan.",
    invalid: "Ada aturan Sudoku yang dilanggar. Periksa kotak berwarna merah.",
    conflicts: "{count} konflik terdeteksi. Periksa angka berwarna merah.",
    clear: "Tidak ada aturan yang dilanggar. Lanjutkan! ♡",
    reset: "Puzzle diulang. Semangat!",
  },
  en: {
    eyebrow: "STILL SUDOKU, BUT",
    headline: "Cudo<em>Q</em>",
    tag: "Time only helps in determining how long you have been enjoying this game.",
    level: "PUZZLE SIZE",
    time: "TIME",
    hint: "Hint",
    erase: "Erase",
    reset: "Reset",
    side: "Drop by drop, the bucket fills.",
    sideText:
      "Fill each row, column, and box with the right numbers. You got this!",
    rule: "Numbers cannot repeat in the same row, column, or box.",
    progress: "YOUR PROGRESS",
    message: "Choose an empty cell to begin ♡",
    modal: "How to play Sudoku",
    got: "Got it!",
    win: "Lovely! Puzzle completed ✨",
    used: "Hints left",
    nohint: "You have used all your hints.",
    invalid: "A Sudoku rule has been broken. Check the red cells.",
    conflicts: "{count} conflicts found. Check the red numbers.",
    clear: "No rules broken. Keep going! ♡",
    reset: "Puzzle reset. You got this!",
  },
};
function t(k) {
  return words[lang][k];
}
function beep(freq = 540, duration = 0.07) {
  try {
    let c = new (window.AudioContext || window.webkitAudioContext)(),
      o = c.createOscillator(),
      g = c.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.045, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    o.connect(g);
    g.connect(c.destination);
    o.start();
    o.stop(c.currentTime + duration);
    o.onended = () => c.close();
  } catch (e) {}
}
function newGame() {
  const generated = makePuzzle(size);
  puzzle = generated.puzzle;
  solution = generated.solution;
  values = [...puzzle];
  selected = -1;
  hints = 3;
  seconds = 0;
  finished = false;
  $("hintCount").textContent = hints;
  $("message").textContent = t("message");
  render();
  updateStats();
  $("time").textContent = "00:00";
}
function getConflicts() {
  const conflicts = new Set();
  const groups = [];

  // Every row and every column must contain unique non-empty numbers.
  for (let r = 0; r < size; r++) {
    groups.push(Array.from({ length: size }, (_, c) => r * size + c));
    groups.push(Array.from({ length: size }, (_, c) => c * size + r));
  }

  // Each 3x3 (or 2x2) mini-box must also contain unique numbers.
  const box = Math.sqrt(size);
  for (let br = 0; br < box; br++) {
    for (let bc = 0; bc < box; bc++) {
      const cells = [];
      for (let r = 0; r < box; r++) {
        for (let c = 0; c < box; c++) {
          cells.push((br * box + r) * size + (bc * box + c));
        }
      }
      groups.push(cells);
    }
  }

  for (const group of groups) {
    const seen = new Map();
    for (const index of group) {
      const value = values[index];
      if (!value) continue;
      if (!seen.has(value)) seen.set(value, []);
      seen.get(value).push(index);
    }
    for (const indexes of seen.values()) {
      if (indexes.length > 1) indexes.forEach((index) => conflicts.add(index));
    }
  }
  return conflicts;
}

function render() {
  const conflicts = getConflicts();
  let board = $("board");
  board.style.setProperty("--n", size);
  board.className = "board size" + size;
  board.innerHTML = "";
  values.forEach((v, i) => {
    let r = Math.floor(i / size),
      c = i % size,
      b = document.createElement("button");
    b.className = "cell";
    if (puzzle[i]) b.classList.add("given");
    if (values[i] && !puzzle[i]) {
      b.classList.add("user-filled");
    }
    if (conflicts.has(i)) b.classList.add("error");
    if (i === selected) b.classList.add("selected");
    if (selected >= 0) {
      let sr = Math.floor(selected / size),
        sc = selected % size,
        box = Math.sqrt(size);
      if (
        r === sr ||
        c === sc ||
        (Math.floor(r / box) === Math.floor(sr / box) &&
          Math.floor(c / box) === Math.floor(sc / box))
      )
        b.classList.add("peer");
      if (v && v === values[selected]) b.classList.add("same");
    }
    if (c === size - 1) b.classList.add("lastcol");
    if (r === size - 1) b.classList.add("lastrow");
    if (
      (size === 9 && r % 3 === 2 && r !== 8) ||
      (size === 4 && r % 2 === 1 && r !== 3)
    )
      b.classList.add("boxbottom");
    b.textContent = v || "";
    b.addEventListener("click", () => {
      selected = i;
      beep(480, 0.05);
      render();
    });
    board.appendChild(b);
  });
  let pad = $("numberPad");
  pad.innerHTML = "";
  for (let n = 1; n <= size; n++) {
    let b = document.createElement("button");
    b.textContent = n;
    b.addEventListener("click", () => enter(n));
    pad.appendChild(b);
  }
  updateStats();
}
function enter(n) {
  if (finished || selected < 0 || puzzle[selected]) return;
  // Let the player enter any number. The rule checker, not the keypad,
  // decides whether the current board contains conflicts.
  values[selected] = n;
  beep(650, 0.07);
  render();
  checkWin();
}
function checkWin() {
  const conflicts = getConflicts();
  const isFull = values.every((value) => value !== 0);
  if (isFull && conflicts.size === 0) {
    finished = true;
    $("message").textContent = t("win");
    beep(790, 0.2);
    return;
  }
  if (conflicts.size > 0) {
    $("message").textContent = t("conflicts").replace(
      "{count}",
      conflicts.size,
    );
  } else if (!finished) {
    $("message").textContent = t("clear");
  }
}
function updateStats() {
  let done = values.filter((v, i) => v && puzzle[i] === 0).length,
    total = puzzle.filter((v) => !v).length;
  $("progress").textContent = `${done} / ${total}`;
  $("progressBar").style.width = (done / total) * 100 + "%";
}
function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  $("langBtn").textContent = l === "id" ? "EN" : "ID";
  $("eyebrow").textContent = t("eyebrow");
  $("headline").innerHTML = t("headline");
  $("tagline").textContent = t("tag");
  $("levelLabel").textContent = t("level");
  $("timeLabel").textContent = t("time");
  $("hintText").textContent = t("hint");
  $("eraseText").textContent = t("erase");
  $("resetText").textContent = t("reset");
  $("sideTitle").textContent = t("side");
  $("sideText").textContent = t("sideText");
  $("ruleText").textContent = t("rule");
  $("bestLabel").textContent = t("progress");
  $("modalTitle").textContent = t("modal");
  $("gotIt").textContent = t("got");
  if (!finished) $("message").textContent = t("message");
  if ($("modal").classList.contains("show")) showInstructions(lang);
}
function showInstructions(l) {
  $("instructions").innerHTML =
    l === "id"
      ? "<p><b>Tujuan:</b> isi semua kotak kosong hingga papan Sudoku lengkap.</p><ul><li>Setiap baris harus berisi angka tanpa pengulangan.</li><li>Setiap kolom juga harus berisi angka tanpa pengulangan.</li><li>Setiap kotak kecil (3×3 untuk Sudoku 9×9, atau 2×2 untuk Mini Sudoku 4×4) harus berisi angka tanpa pengulangan.</li><li>Klik kotak kosong, lalu pilih angka di bawah papan. Kamu bebas memasukkan angka apa pun.</li><li>Jika ada angka yang melanggar aturan, semua kotak yang terlibat akan berubah merah. Perbaiki sampai warna merah hilang.</li><li>Gunakan 3 hint jika membutuhkan bantuan. Angka yang sudah diberikan tidak bisa diubah.</li></ul><p>Isi seluruh papan tanpa pelanggaran aturan untuk menang. Selamat bermain! ♡</p>"
      : "<p><b>Goal:</b> fill every empty cell to complete the Sudoku grid.</p><ul><li>Each row must contain numbers without repeating.</li><li>Each column must also contain numbers without repeating.</li><li>Each small box (3×3 in 9×9 Sudoku, or 2×2 in 4×4 Mini Sudoku) must contain numbers without repeating.</li><li>Click an empty cell, then choose any number below the board. You are free to enter any number.</li><li>If a number breaks a rule, all cells involved will turn red. Fix the conflicts until the red marks disappear.</li><li>Use your 3 hints whenever you need help. Given numbers cannot be changed.</li></ul><p>Fill the whole grid without breaking any rules to win. Have fun! ♡</p>";
}
document.querySelectorAll("[data-size]").forEach((b) =>
  b.addEventListener("click", () => {
    size = +b.dataset.size;
    document
      .querySelectorAll("[data-size]")
      .forEach((x) => x.classList.toggle("selected", x === b));
    beep(500);
    newGame();
  }),
);
$("hintBtn").addEventListener("click", () => {
  if (hints <= 0) {
    $("message").textContent = t("nohint");
    beep(200);
    return;
  }
  let candidates = values
    .map((v, i) => (v === 0 ? i : -1))
    .filter((i) => i >= 0);
  if (!candidates.length) return;
  let i =
    selected >= 0 && values[selected] === 0
      ? selected
      : candidates[Math.floor(Math.random() * candidates.length)];
  selected = i;
  values[i] = solution[i];
  hints--;
  $("hintCount").textContent = hints;
  $("message").textContent = `${t("used")}: ${hints}`;
  beep(720, 0.1);
  render();
  checkWin();
});
$("eraseBtn").addEventListener("click", () => {
  if (selected >= 0 && !puzzle[selected]) {
    values[selected] = 0;
    beep(320);
    render();
    checkWin();
  }
});
$("resetBtn").addEventListener("click", () => {
  newGame();
  beep(400);
  $("message").textContent = t("reset");
});
$("helpBtn").addEventListener("click", () => {
  $("modal").classList.add("show");
  showInstructions(lang);
  beep(600);
});
$("closeModal").addEventListener("click", () =>
  $("modal").classList.remove("show"),
);
$("gotIt").addEventListener("click", () => $("modal").classList.remove("show"));
$("modal").addEventListener("click", (e) => {
  if (e.target === $("modal")) $("modal").classList.remove("show");
});
$("langBtn").addEventListener("click", () => {
  setLang(lang === "id" ? "en" : "id");
  beep(520);
});
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", () => {
    document
      .querySelectorAll("[data-lang]")
      .forEach((x) => x.classList.toggle("active", x === b));
    showInstructions(b.dataset.lang);
    beep(520);
  }),
);
timer = setInterval(() => {
  if (!finished) {
    seconds++;
    $("time").textContent =
      String(Math.floor(seconds / 60)).padStart(2, "0") +
      ":" +
      String(seconds % 60).padStart(2, "0");
  }
}, 1000);
setLang("id");
newGame();
