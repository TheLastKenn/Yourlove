const titleEl = document.getElementById("title");
const subtitleEl = document.getElementById("subtitle");
const messageEl = document.getElementById("message");
const slideEl = document.getElementById("slide");
const musicEl = document.getElementById("music");

const TITLE = "Feliz Cumpleaños, Amor";
const SUBTITLE = "Te amo mi bebe";
const MESSAGE = "Que cada día a tu lado sea una aventura. Te adoro.";

titleEl.textContent = TITLE;
subtitleEl.textContent = SUBTITLE;
messageEl.textContent = MESSAGE;

// Poem: expanded love poem for Laura (longer, spaced)
const poem = `Laura, ojos verdes, esmeraldas que guardan la luna,
en tus ojos sueño mares, y en tus labios nace la fortuna.

Cuando las nubes se acercan y susurran suaves cuentos,
mi alma se abre en silencios y te entrega sus alientos.

Ricitos de oro que flotan como luces en la mañana,
tu voz despierta mi casa y hace clara cada ventana.

Sueño con caminar contigo por senderos de nubes,
donde el tiempo se detiene y sólo existen los arrulles.

Te nombro en cada noche, te llamo en cada amanecer;
la luna pone testigo y el viento aprende a aprender.

Prometo cuidarte siempre, ser abrigo en tu invierno,
prometo ser tu puerto, tu canción, tu lento y tierno verso.

Siento que todo es posible cuando me miras y sonries:
se disuelven mis temores, se iluminan mis días fríos.

Eres mi refugio y canto, mi cielo, mi dicha y mi querer,
Para Lau, mi princesa: en tus brazos quiero renacer.`;

document.addEventListener('DOMContentLoaded', ()=>{
  const poemEl = document.getElementById('poemText');
  const poemAuth = document.getElementById('poemAuthor');
  if (poemEl) poemEl.textContent = poem;
  if (poemAuth) poemAuth.textContent = 'Para Lau mi princesa';
});

// card element for possible scroll interactions
const cardEl = document.querySelector('.card');

let images = [];
let idx = 0;
let playing = true;
let interval = null;

// Load manifest, try images/manifest.json first, then fallback to ./manifest.json
function loadManifest(){
  return fetch("images/manifest.json").then(r=>{
    if (!r.ok) throw new Error("no images/manifest");
    return r.json().then(list=>{
      images = list.map(n => "images/" + n);
      return true;
    });
  }).catch(()=>{
    return fetch("manifest.json").then(r=>{
      if (!r.ok) throw new Error("no root manifest");
      return r.json().then(list=>{
        images = list.map(n => n);
        return true;
      });
    }).catch(err=>{
      console.error("No manifest found", err);
      return false;
    });
  });
}

loadManifest().then(found=>{
  if (!found) {
    slideEl.alt = "No hay imágenes disponibles";
    return;
  }
  if (!images || images.length === 0) {
    slideEl.alt = "No hay imágenes en manifest";
    return;
  }
  show(0);
  start();
});

function show(i){
  if (!images || images.length === 0) return;
  idx = ((i % images.length) + images.length) % images.length;
  const url = images[idx];
  const img = new Image();
  img.onload = () => {
    slideEl.src = url;
    setTimeout(()=> slideEl.style.opacity = 1, 20);
  };
  img.onerror = ()=> {
    slideEl.alt = "Imagen no encontrada: " + url;
  };
  slideEl.style.opacity = 0;
  img.src = url;
}

function next(){ show(idx + 1); }
function prev(){ show(idx - 1); }

function start(){
  stop();
  interval = setInterval(next, 4000);
  playing = true;
  document.getElementById("play").textContent = "⏸";
  if (musicEl.src) musicEl.play().catch(()=>{});
}
function stop(){
  if (interval) clearInterval(interval);
  interval = null;
  playing = false;
  document.getElementById("play").textContent = "▶";
  if (!musicEl.paused) musicEl.pause();
}

document.getElementById("next").addEventListener("click", ()=>{ next(); if(playing) start(); });
document.getElementById("prev").addEventListener("click", ()=>{ prev(); if(playing) start(); });
document.getElementById("play").addEventListener("click", ()=>{ if(playing) stop(); else start(); });

function makeHearts(n=24){
  const container = document.getElementById("hearts");
  for(let i=0;i<n;i++){
    const h = document.createElement("div");
    h.className = "heart";
    const size = 8 + Math.random()*36;
    h.style.width = size + "px";
    h.style.height = size + "px";
    h.style.left = (Math.random()*100) + "vw";
    h.style.bottom = (-10 - Math.random()*10) + "vh";
    h.style.animationDuration = (6 + Math.random()*8) + "s";
    h.style.animationDelay = (Math.random()*4) + "s";
    h.style.opacity = 0.8;
    container.appendChild(h);
  }
}
makeHearts(30);

// Try several possible filenames (handle spaces, different naming)
const possibleSongs = [
  "이하이 (LeeHi) - 'ONLY' Official MV (ENGCHN).mp3",
  "Be my only love.mp3",
  "Be%20my%20only%20love.mp3",
  "be-my-only-love.mp3",
  "be_my_only_love.mp3",
  "bemyonlylove.mp3",
  "be my only love.mp3"
];

// New loader: fetch full file as blob to improve reliability and play after canplaythrough
async function fetchAndLoad(name){
  const url = encodeURI(name);
  const statusEl = document.getElementById('audioStatus');
  if (statusEl) { statusEl.textContent = 'Cargando audio...'; statusEl.className = 'audio-status loading'; }
  try{
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('not ok');
    const buf = await resp.arrayBuffer();
    const blob = new Blob([buf], {type: 'audio/mpeg'});
    const blobUrl = URL.createObjectURL(blob);
    musicEl.src = blobUrl;
    musicEl.preload = 'auto';
    // wait for canplaythrough (or timeout)
    await new Promise((resolve, reject)=>{
      let done = false;
      const t = setTimeout(()=>{ if (!done) { done=true; resolve(); } }, 8000);
      function onCan(){ if (done) return; done=true; clearTimeout(t); resolve(); }
      function onErr(){ if (done) return; done=true; clearTimeout(t); resolve(); }
      musicEl.addEventListener('canplaythrough', onCan, {once:true});
      musicEl.addEventListener('error', onErr, {once:true});
    });
    if (statusEl) { statusEl.textContent = ''; statusEl.className = 'audio-status'; }
    // try to play
    await musicEl.play().catch(()=>{});
    // once playing, hide forcePlay if present
    const forcePlayBtn = document.getElementById('forcePlay');
    if (forcePlayBtn) forcePlayBtn.style.display = 'none';
    return true;
  }catch(e){
    if (statusEl) { statusEl.textContent = 'Audio no disponible: ' + name; statusEl.className = 'audio-status error'; }
    return false;
  }
}

async function tryLoadSong(list){
  for (const name of list){
    const ok = await fetchAndLoad(name);
    if (ok) return;
  }
  // fallback: set first encoded name
  musicEl.src = encodeURI(list[0]);
  ensureMusic();
}

tryLoadSong(possibleSongs);

// Ensure music plays and attempts to prevent pause (best-effort)
function ensureMusic(){
  try{
    musicEl.loop = true;
    musicEl.autoplay = true;
    musicEl.play().catch(()=>{});
  }catch(e){}

  // If audio is paused for any reason, try to resume immediately
  musicEl.addEventListener('pause', ()=>{
    musicEl.play().catch(()=>{});
  });
  // In case ended fires, restart
  musicEl.addEventListener('ended', ()=>{
    musicEl.play().catch(()=>{});
  });
  // Try to restart when page becomes visible or focused
  document.addEventListener('visibilitychange', ()=>{ if (!document.hidden) musicEl.play().catch(()=>{}); });
  window.addEventListener('focus', ()=> musicEl.play().catch(()=>{}));
}

// Visible play button to unlock audio on browsers that block autoplay
const forcePlayBtn = document.getElementById('forcePlay');
if (forcePlayBtn) {
  forcePlayBtn.addEventListener('click', ()=>{
    musicEl.play().then(()=>{
      forcePlayBtn.style.display = 'none';
    }).catch(()=>{
      // still hide to avoid revealing errors
      forcePlayBtn.style.display = 'none';
    });
  });
  // hide button if audio already playing
  setTimeout(()=>{
    if (musicEl && !musicEl.paused) forcePlayBtn.style.display = 'none';
  }, 500);
}