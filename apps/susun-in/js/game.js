export function createGame({ getWords, onChange, onSuccess, onWrong }) {
  let answer = "";
  let letters = [];
  let selected = [];
  let solved = false;
  let lastWord = "";

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function chooseWord() {
    const words = getWords();
    if (!words.length) throw new Error("Bank kata masih kosong.");
    let next = words[Math.floor(Math.random() * words.length)].toUpperCase();
    if (words.length > 1) {
      let attempts = 0;
      while (next === lastWord && attempts < 10) {
        next = words[Math.floor(Math.random() * words.length)].toUpperCase();
        attempts++;
      }
    }
    lastWord = next;
    answer = next;
    letters = shuffle([...answer].map((char, index) => ({ id: `${Date.now()}-${index}-${Math.random()}`, char, used: false })));
    selected = [];
    solved = false;
    onChange(getState());
  }

  function getState() {
    return {
      answerLength: [...answer].length,
      selected: [...selected],
      letters: letters.map(letter => ({ ...letter })),
      solved,
      answer
    };
  }

  function pickLetter(id) {
    if (solved) return;
    const letter = letters.find(item => item.id === id);
    if (!letter || letter.used) return;
    letter.used = true;
    selected.push(letter);
    onChange(getState());

    if (selected.length === [...answer].length) {
      const attempt = selected.map(item => item.char).join("");
      if (attempt === answer) {
        solved = true;
        onChange(getState());
        onSuccess(answer);
      } else {
        onWrong();
      }
    }
  }

  function removeLetter(index) {
    if (solved || !selected[index]) return;
    const [removed] = selected.splice(index, 1);
    const original = letters.find(item => item.id === removed.id);
    if (original) original.used = false;
    onChange(getState());
  }

  return { start: chooseWord, pickLetter, removeLetter, getState };
}
