/* ═══ Белый список — единственный источник контента ═══ */
const CARTOONS = [
  { id: "AzTQyMrmPGg", title: "Fixiki · All About Nolik",   author: "The Fixies" },
  { id: "icDiTDQ_D0c", title: "Fixiki · Skyscope",          author: "The Fixies" },
  { id: "tr6RtD_ek30", title: "Фиксики · Большой секрет",   author: "полный метр" },
  { id: "YtWDw3N5hXw", title: "Фиксики · Серии Дим Димыча", author: "сборник" },
];

/* ═══ Список ═══ */
const grid = document.getElementById("grid");
CARTOONS.forEach((c, i) => {
  const b = document.createElement("button");
  b.className = "mult";
  b.innerHTML = `
    <span class="thumb">
      <img src="https://i.ytimg.com/vi/${c.id}/hqdefault.jpg" alt="" loading="lazy">
      <span class="play"></span>
    </span>
    <span class="meta"><b>${c.title}</b><small>${c.author}</small></span>`;
  b.addEventListener("click", () => openPlayer(i));
  grid.appendChild(b);
});

/* ═══ Запертый плеер (YouTube IFrame API) ═══ */
let player = null, progressTimer = null, hideTimer = null;

const playerScreen = document.getElementById("playerScreen");
const btnPlay  = document.getElementById("btnPlay");
const chrome_  = document.getElementById("chrome");
const topbar   = document.getElementById("topbar");
const progress = document.getElementById("progress");

const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);
let apiReady = false;
window.onYouTubeIframeAPIReady = () => { apiReady = true; };

function openPlayer(index) {
  const c = CARTOONS[index];
  if (!c) return;                                  // только из белого списка
  document.getElementById("nowTitle").textContent = c.title;
  playerScreen.classList.add("on");

  const create = () => {
    const playerVars = {
      autoplay: 1,
      controls: 0,        // без родного UI YouTube
      rel: 0,
      fs: 0,
      disablekb: 1,
      playsinline: 1,
      iv_load_policy: 3,
    };
    if (location.protocol.startsWith("http")) playerVars.origin = location.origin;
    player = new YT.Player("yt", {
      videoId: c.id,
      playerVars,
      events: {
        onReady: e => { e.target.playVideo(); startProgress(); },
        onStateChange: e => {
          btnPlay.textContent = (e.data === YT.PlayerState.PLAYING) ? "❚❚" : "▶";
          if (e.data === YT.PlayerState.ENDED) closePlayer();   // не показываем «похожие»
        },
        onError: () => { toastMsg("Այս մուլտիկը հասանելի չէ 😔"); closePlayer(); },
      },
    });
  };
  apiReady ? create() : (window.onYouTubeIframeAPIReady = () => { apiReady = true; create(); });
  showChrome();
}

function closePlayer() {
  clearInterval(progressTimer);
  if (player) { player.destroy(); player = null; }
  playerScreen.classList.remove("on");
}

document.getElementById("btnBack").addEventListener("click", closePlayer);
btnPlay.addEventListener("click", () => {
  if (!player) return;
  player.getPlayerState() === YT.PlayerState.PLAYING ? player.pauseVideo() : player.playVideo();
  showChrome();
});
document.getElementById("btnReplay").addEventListener("click", () => {
  if (player) { player.seekTo(0); player.playVideo(); showChrome(); }
});

function startProgress() {
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    if (!player || !player.getDuration) return;
    const d = player.getDuration(), t = player.getCurrentTime();
    if (d > 0) progress.style.width = (t / d * 100) + "%";
  }, 500);
}

/* шилд: тап = показать/спрятать кнопки, клики в YouTube не проходят */
document.getElementById("shield").addEventListener("click", () =>
  chrome_.classList.contains("hidden") ? showChrome() : hideChrome());
function showChrome() {
  chrome_.classList.remove("hidden"); topbar.classList.remove("hidden");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideChrome, 4000);
}
function hideChrome() { chrome_.classList.add("hidden"); topbar.classList.add("hidden"); }

/* тост */
let toastTimer = null;
function toastMsg(text) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast"; t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2500);
}

document.addEventListener("contextmenu", e => e.preventDefault());
