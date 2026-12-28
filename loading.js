document.addEventListener("click", () => {
  playStartupSound();
}, { once: true });

window.addEventListener("DOMContentLoaded", () => {

  let progress = 0;
  let lastBeep = 0;

  const percent = document.getElementById("loading-percent");
  const text = document.getElementById("loading-text");
  const bar = document.getElementById("progress-fill");
  const screen = document.getElementById("loading-screen");

  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 3) + 1;
    if (progress > 100) progress = 100;

    percent.textContent = progress + "%";
    bar.style.width = progress + "%";

    if (progress < 30) {
      text.textContent = "Initializing...";
    } 
    else if (progress < 60) {
      text.textContent = "Loading assets...";
    } 
    else if (progress < 90) {
      text.textContent = "Preparing interface...";
    } 
    else {
      text.textContent = "Almost done...";
    }

    if (progress - lastBeep >= 30 && progress < 100) {
      playBeepSound();
      lastBeep = progress;
    }

/*    if (progress === 100) {
      playCompleteSound();
      clearInterval(interval);

      setTimeout(() => {
        screen.style.opacity = "0";
        screen.style.pointerEvents = "none";

        setTimeout(() => {
          screen.style.display = "none";
          document.body.style.overflow = "auto";
        }, 500);
      }, 500);
    }*/


    if (progress === 100) {
        if (audioCtx && audioCtx.state === "running") playCompleteSound();
        clearInterval(interval);

        // fade out loading screen
        setTimeout(() => {
            screen.style.opacity = "0";
            screen.style.pointerEvents = "none";
            setTimeout(() => {
                screen.style.display = "none";
                document.body.style.overflow = "auto";

                // ⛅ tahap "desktop kosong"
                setTimeout(() => {
                    document.body.classList.add("desktop-ready");
                    playBootSound();
                }, 10); // delay sebelum main content muncul
            }, 500);
        }, 300);
    }
  }, 80);
});

