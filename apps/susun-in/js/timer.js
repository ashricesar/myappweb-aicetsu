let startedAt = null;
let intervalId = null;
let elapsedBeforePause = 0;

export function createTimer(onTick) {
  function render() {
    const elapsed = startedAt === null
      ? elapsedBeforePause
      : elapsedBeforePause + Math.floor((Date.now() - startedAt) / 1000);
    const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const seconds = String(elapsed % 60).padStart(2, "0");
    onTick(`${minutes}:${seconds}`);
  }

  return {
    start() {
      if (intervalId !== null) return;
      startedAt = Date.now();
      intervalId = window.setInterval(render, 250);
      render();
    },
    stop() {
      if (intervalId !== null) {
        elapsedBeforePause += Math.floor((Date.now() - startedAt) / 1000);
        window.clearInterval(intervalId);
        intervalId = null;
        startedAt = null;
      }
      render();
    },
    reset() {
      if (intervalId !== null) window.clearInterval(intervalId);
      intervalId = null;
      startedAt = null;
      elapsedBeforePause = 0;
      render();
    }
  };
}
