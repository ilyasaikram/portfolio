const scrollBtn = document.getElementById("scrollTopBtn");

// Fungsi helper untuk mendapatkan scroll position dari manapun scroll terjadi
function getScrollY() {
  return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
}

function handleScroll() {
  if (getScrollY() > 300) {
    scrollBtn.style.display = "block";
  } else {
    scrollBtn.style.display = "none";
  }
}

// Dengarkan scroll dari window DAN document (untuk menangkap scroll di body)
window.addEventListener("scroll", handleScroll);
document.addEventListener("scroll", handleScroll, true);

scrollBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
});


const cursor = document.getElementById("custom-cursor");
const effectContainer = document.getElementById("cursor-effects");

const colors = [
  "#FFFFFF", "#E0FFFF", "#ADD8E6",
  "#87CEEB", "#FFD700", "#E6E6FA"
];

document.addEventListener("mousemove", e => {
  // move cursor
  cursor.style.left = e.clientX + "px";
  cursor.style.top = e.clientY + "px";

  // create star
  if (Math.random() > 0.3) createStar(e.clientX, e.clientY);
});

function createStar(x, y) {
  const star = document.createElement("div");
  const size = 6 + Math.random() * 10;
  const color = colors[Math.floor(Math.random() * colors.length)];

  star.innerHTML = `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}">
      <path fill="${color}"
        d="M12,0 L15,8 L24,8 L17,13 L20,21 L12,16 L4,21 L7,13 L0,8 L9,8 Z"/>
    </svg>
  `;

  star.style.position = "fixed";
  star.style.left = x + "px";
  star.style.top = y + "px";
  star.style.pointerEvents = "none";
  star.style.zIndex = 9999;
  star.style.opacity = 1;
  star.style.transform = "translate(-50%, -50%)";

  effectContainer.appendChild(star);

  let life = 1;
  const driftX = Math.random() * 2 - 1;
  const driftY = 1 + Math.random() * 2;
  const rotate = Math.random() * 5;

  const anim = setInterval(() => {
    life -= 0.02;
    y += driftY;
    x += driftX;

    star.style.top = y + "px";
    star.style.left = x + "px";
    star.style.opacity = life;
    star.style.transform =
      `translate(-50%, -50%) rotate(${rotate * 10}deg)`;

    if (life <= 0) {
      clearInterval(anim);
      star.remove();
    }
  }, 30);
}

const messages = [
  "Halo! Selamat datang di Web Portofolio saya!",
  "Violet Evergarden waifu terbaik!",
  "Mau ngopi dulu?",
  "Istirahat dulu, coding-nya nanti saja!",
  "Anda suka website ini?",
  "Kamu sudah makan?",
  "Jangan lupa minum air!",
  "Ayo kita malas bersama!",
  "Coding itu susah, mending tidur!",
  "Klik di sini untuk virus gratis! Hehe bercanda...",
  "Sudah cek Facebook hari ini?",
  "Mau dengar lelucon? Deadline-mu besok!",
  "Ayo main game saja!",
  "Kamu terlihat lelah, istirahat saja!",
  "Saya rindu Windows XP!",
  "Sudah nyawit hari ini?",
  "Sudah ngarbit hari ini?",
  "Error lagi? Coba restart dulu!",
  "Apa kabar? Masih semangat ngoding?",
  "Saya kangen jadi asisten virtual!",
  "Semicolon itu penting; jangan lupa!",
  "Saya suka warna ungu (Violet), bagaimana denganmu?",
  "Kamu punya banyak tab browser yang terbuka!",
  "Jangan lupa backup data kamu!",
  "Kamu tahu cara keluar dari Vim? Tolong inimah, cara keluarnya begimana bjir?!",
  "Sorry gak ada darkmode ya...",
  "Kau tau?, ini website ngelag banget karena kebanyakan gif",
  "Mau dengar rahasia? Saya sebenarnya AI!",
  "Kamu sudah update Windows hari ini?",
  "Jangan lupa matikan komputer sebelum tidur!",
  "Cara convert animasi svg ke gif",
  "Kamu pernah dengar tentang Y2K?",
  "Saya rindu era dial-up internet!",
  "Kamu terlalu banyak scroll media sosial!",
  "Mau saya ceritakan tentang sejarah komputer?",
  "Terima kasih sudah mengunjungi website saya!"
];

let lastMsg = 0;

document.addEventListener("mousemove", e => {
  const now = Date.now();
  if (now - lastMsg > 8000 && Math.random() > 0.95) {
    playPopSound();
    showMessage(e.clientX, e.clientY);
    lastMsg = now;
  }
});

function showMessage(x, y) {
  const msg = document.createElement("div");
  msg.textContent =
    messages[Math.floor(Math.random() * messages.length)];

  msg.style.position = "fixed";
  msg.style.left = x + "px";
  msg.style.top = (y - 40) + "px";
  msg.style.background = "#FFFFCC";
  msg.style.border = "2px solid #9966CC";
  msg.style.padding = "6px 10px";
  msg.style.fontWeight = "bold";
  msg.style.pointerEvents = "none";
  msg.style.zIndex = 9998;

  document.body.appendChild(msg);

  let opacity = 1;
  const fade = setInterval(() => {
    opacity -= 0.02;
    msg.style.opacity = opacity;
    msg.style.top = (y - 40 - (1 - opacity) * 30) + "px";
    if (opacity <= 0) {
      clearInterval(fade);
      msg.remove();
    }
  }, 40);
}

