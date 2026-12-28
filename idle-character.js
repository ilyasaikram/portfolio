(() => {
  const IDLE_DELAY = 5 * 60 * 1000;
  const CROSSING_DURATION = 30 * 1000;
  const MESSAGE_DURATION = 8 * 1000;

  const layer = document.createElement("div");
  layer.className = "idle-character-layer";
  layer.hidden = true;
  layer.setAttribute("aria-hidden", "true");

  const character = document.createElement("img");
  character.className = "idle-character";
  character.src = "Images/easter-egg/ilyasa.gif";
  character.alt = "";
  character.draggable = false;

  const bubble = document.createElement("div");
  bubble.className = "idle-character-message";
  layer.append(character, bubble);
  document.body.appendChild(layer);

  const music = new Audio("Audio/spring-yard-zone.mp3");
  music.preload = "none";
  music.loop = true;
  music.volume = 0.25;
  layer.append(music);
  let musicStarting = false;

  let idleTimer = null;
  let animationFrame = null;
  let running = false;
  let exitAtEdge = false;
  let leftward = true;
  let elapsed = 0;
  let previousTime = null;
  let messageElapsed = 0;
  let messageIndex = -1;
  let characterWidth = 0;
  let bubbleWidth = 0;
  let viewportWidth = 0;

  function playMusic() {
    if (!running || document.hidden || !music.paused || musicStarting) return;
    musicStarting = true;
    music.play().catch(() => {
      // Browser bisa meminta klik/tap terlebih dahulu. Coba kembali pada
      // interaksi pengguna berikutnya, tanpa mengganggu animasi karakter.
    }).finally(() => {
      musicStarting = false;
      if (!running || document.hidden) music.pause();
    });
  }

  function stopMusic() {
    music.pause();
    music.currentTime = 0;
  }

  function changeMessage() {
    // Gunakan daftar yang sama dengan efek kursor, tanpa menyalinnya.
    const count = messages.length;
    if (!count) return;
    const next = Math.floor(Math.random() * (count - (messageIndex >= 0 && count > 1 ? 1 : 0)));
    messageIndex = count > 1 && next >= messageIndex && messageIndex >= 0 ? next + 1 : next;
    bubble.textContent = messages[messageIndex];
    bubbleWidth = bubble.getBoundingClientRect().width;
  }

  function measure() {
    viewportWidth = document.documentElement.clientWidth;
    characterWidth = character.getBoundingClientRect().width;
    bubbleWidth = bubble.getBoundingClientRect().width;
    bubble.style.bottom = `${character.getBoundingClientRect().height + 8}px`;
  }

  function paint() {
    const progress = Math.min(elapsed / CROSSING_DURATION, 1);
    const distance = viewportWidth + characterWidth;
    const x = leftward
      ? viewportWidth - progress * distance
      : -characterWidth + progress * distance;
    character.style.transform = `translateX(${x}px) scaleX(${leftward ? 1 : -1})`;

    // Balon tetap terbaca di layar walaupun karakter mendekati tepi.
    const center = x + characterWidth / 2;
    const bubbleX = Math.max(8, Math.min(center - bubbleWidth / 2, viewportWidth - bubbleWidth - 8));
    bubble.style.transform = `translateX(${bubbleX}px)`;
    bubble.style.visibility = center < 0 || center > viewportWidth ? "hidden" : "visible";
  }

  function scheduleIdle() {
    clearTimeout(idleTimer);
    idleTimer = null;
    if (!running && !document.hidden) {
      idleTimer = setTimeout(start, IDLE_DELAY);
    }
  }

  function finish() {
    running = false;
    stopMusic();
    layer.hidden = true;
    animationFrame = null;
    previousTime = null;
    // Hitung lima menit baru setelah karakter benar-benar keluar.
    scheduleIdle();
  }

  function tick(now) {
    animationFrame = null;
    if (!running || document.hidden) return;
    const delta = previousTime === null ? 0 : now - previousTime;
    previousTime = now;
    elapsed += delta;
    messageElapsed += delta;

    if (elapsed >= CROSSING_DURATION) {
      if (exitAtEdge) {
        elapsed = CROSSING_DURATION;
        paint();
        finish();
        return;
      }
      const crossings = Math.floor(elapsed / CROSSING_DURATION);
      if (crossings % 2) leftward = !leftward;
      elapsed %= CROSSING_DURATION;
    }
    if (messageElapsed >= MESSAGE_DURATION) {
      messageElapsed %= MESSAGE_DURATION;
      changeMessage();
    }
    paint();
    animationFrame = requestAnimationFrame(tick);
  }

  function start() {
    idleTimer = null;
    if (running || document.hidden) return;
    running = true;
    exitAtEdge = false;
    leftward = true;
    elapsed = 0;
    messageElapsed = 0;
    previousTime = null;
    layer.hidden = false;
    changeMessage();
    measure();
    paint();
    playMusic();
    animationFrame = requestAnimationFrame(tick);
  }

  function onActivity() {
    if (running) {
      // Aktivitas tidak memotong lintasan yang sedang berlangsung.
      exitAtEdge = true;
    } else {
      scheduleIdle();
    }
  }

  for (const event of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "touchmove", "scroll"]) {
    document.addEventListener(event, onActivity, { passive: true, capture: true });
  }
  for (const event of ["click", "keydown", "touchend"]) {
    document.addEventListener(event, playMusic, { passive: true });
  }
  window.addEventListener("pagehide", () => music.pause());
  window.addEventListener("resize", () => {
    onActivity();
    if (running) { measure(); paint(); }
  });
  character.addEventListener("load", () => {
    if (running) { measure(); paint(); }
  });
  document.fonts?.ready.then(() => {
    if (running) { measure(); paint(); }
  });
  document.addEventListener("visibilitychange", () => {
    clearTimeout(idleTimer);
    idleTimer = null;
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    previousTime = null;
    if (document.hidden) {
      music.pause();
      return;
    }
    if (running) {
      // Kembali ke tab dianggap aktivitas; lanjutkan sisa lintasan.
      exitAtEdge = true;
      playMusic();
      animationFrame = requestAnimationFrame(tick);
    } else {
      scheduleIdle();
    }
  });

  scheduleIdle();
})();
