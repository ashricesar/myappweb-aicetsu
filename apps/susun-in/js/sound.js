export function createSound() {
  const clickAudio = document.getElementById("click-sfx");
  const successAudio = document.getElementById("success-sfx");

  function play(audio) {
    if (!audio) return;
    audio.currentTime = 0;
    const result = audio.play();
    if (result && typeof result.catch === "function") result.catch(() => {
      // Browser may block audio until the first user interaction.
    });
  }

  return {
    click() { play(clickAudio); },
    success() { play(successAudio); }
  };
}
