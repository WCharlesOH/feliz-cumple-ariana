(() => {
  "use strict";

  const cfg = window.CUMPLE || {};
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const portada = $("portada");
  const escena = $("escena");
  const btnAbrir = $("btnAbrir");
  const btnSonido = $("btnSonido");
  const musica = $("musica");
  const caption = $("caption");
  const apodoEl = $("apodo");
  const centro = $("centro");
  const centroImg = $("centroImg");
  const contenido = $("contenido");
  const fuegoEl = $("fuego");
  const burstEl = $("burst");
  const flashEl = $("flash");
  const fondos = [$("fondoA"), $("fondoB")];
  const gatoGrande = $("gatoGrande");
  const lienzosGatos = [...document.querySelectorAll(".gato")];
  const bailarines = [...document.querySelectorAll(".bailarin img")];

  // ---------- Textos desde la config ----------
  if (cfg.nombre) {
    $("nombre").textContent = cfg.nombre;
    document.title = `Feliz Cumpleaños ${cfg.nombre} 💖`;
  }
  if (cfg.textoBoton) $("btnTexto").textContent = cfg.textoBoton;
  if (cfg.cancion && cfg.cancion !== musica.getAttribute("src")) musica.src = cfg.cancion;

  const intros = cfg.intros && cfg.intros.length ? cfg.intros : ["POV: hoy es tu cumpleaños 💖"];
  const frases = cfg.frases && cfg.frases.length ? cfg.frases : ["Feliz cumpleaños"];
  const apodos = cfg.apodos || [];
  const fotos = cfg.fotos && cfg.fotos.length ? cfg.fotos : [];
  const BEAT = 60000 / (cfg.bpm || 136);
  const INICIO_CANCION = Number(cfg.inicioCancion) || 0;
  const N_GATOS = cfg.gatosCuadros || 53;
  const VUELTA_GATO = BEAT * (cfg.gatosBeatsPorVuelta || 4);
  const BEATS_CALMA = cfg.beatsCalma || 8;
  const BEATS_FIESTA = cfg.beatsFiesta || 32;
  escena.style.setProperty("--beat", `${Math.round(BEAT)}ms`);

  // ---------- Precarga de fotos (mientras se ve la portada) ----------
  fotos.forEach((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  });

  // ---------- Gatito bailando (secuencia de PNG) ----------
  const cuadrosGato = [];
  for (let i = 1; i <= N_GATOS; i++) {
    const img = new Image();
    img.decoding = "async";
    img.src = `${cfg.gatosCarpeta || "gatos/gato-"}${String(i).padStart(2, "0")}.png`;
    cuadrosGato.push(img);
  }
  let t0Gatos = 0;
  let ultimoCuadro = -1;
  function ajustarLienzos() {
    const ref = cuadrosGato[0];
    if (!ref.naturalWidth) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    lienzosGatos.forEach((c) => {
      const w = Math.round(c.clientWidth * d);
      const h = Math.round(w * ref.naturalHeight / ref.naturalWidth);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; ultimoCuadro = -1; }
    });
  }
  function bailarGatos(t) {
    if (!escena.hidden && !document.hidden) {
      const idx = Math.floor((((t - t0Gatos) % VUELTA_GATO) + VUELTA_GATO) % VUELTA_GATO / VUELTA_GATO * N_GATOS);
      const img = cuadrosGato[idx];
      if (idx !== ultimoCuadro && img.complete && img.naturalWidth) {
        lienzosGatos.forEach((c) => {
          const g = c.getContext("2d");
          g.clearRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0, c.width, c.height);
        });
        ultimoCuadro = idx;
      }
    }
    requestAnimationFrame(bailarGatos);
  }
  window.addEventListener("resize", ajustarLienzos);
  cuadrosGato[0].addEventListener("load", ajustarLienzos);

  // ---------- Canción: empieza en el segundo indicado (p. ej. 1:25) ----------
  const irAlInicio = () => {
    try { musica.currentTime = INICIO_CANCION; } catch (e) { /* aún sin metadatos */ }
  };
  if (musica.readyState >= 1) irAlInicio();
  else musica.addEventListener("loadedmetadata", irAlInicio, { once: true });
  // Al terminar, vuelve a empezar desde el mismo punto (no desde 0:00)
  musica.addEventListener("ended", () => { irAlInicio(); musica.play().catch(() => {}); });
  // Si al dar play el navegador la puso en 0, la regresa al punto elegido
  musica.addEventListener("playing", () => {
    if (INICIO_CANCION && musica.currentTime < INICIO_CANCION - 1 && !musica.dataset.ok) irAlInicio();
    musica.dataset.ok = "1";
  }, { once: true });

  // ¿Existe la canción?
  let hayCancion = null;
  fetch(musica.getAttribute("src"), { method: "HEAD", cache: "no-store" })
    .then((r) => { hayCancion = r.ok; if (!r.ok && abierto) btnSonido.hidden = true; })
    .catch(() => { hayCancion = false; });
  musica.addEventListener("error", () => { hayCancion = false; btnSonido.hidden = true; });

  // ---------- Corazones de la portada ----------
  const corazonesPortada = portada.querySelector(".portada__corazones");
  const emojis = ["💖", "💕", "💗", "💘", "✨", "🎈"];
  for (let i = 0; i < (reduceMotion ? 0 : 14); i++) {
    const s = document.createElement("span");
    s.textContent = emojis[i % emojis.length];
    s.style.left = `${Math.random() * 100}%`;
    s.style.setProperty("--t", `${16 + Math.random() * 20}px`);
    s.style.setProperty("--d", `${7 + Math.random() * 6}s`);
    s.style.setProperty("--delay", `${-Math.random() * 10}s`);
    s.style.setProperty("--x", `${(Math.random() - 0.5) * 120}px`);
    corazonesPortada.appendChild(s);
  }

  // ---------- Abrir la sorpresa ----------
  let abierto = false;
  let silencio = false;

  btnAbrir.addEventListener("click", () => {
    if (abierto) return;
    abierto = true;

    // El audio se inicia dentro del clic para que el celular lo permita.
    if (hayCancion !== false) {
      musica.volume = 0.9;
      if (musica.readyState >= 1 && Math.abs(musica.currentTime - INICIO_CANCION) > 1) irAlInicio();
      musica.play().catch(() => {});
      btnSonido.hidden = false;
    }

    portada.classList.add("saliendo");
    escena.hidden = false;
    setTimeout(() => { portada.hidden = true; }, 650);

    confetiInicial();
    iniciarCorazonesSuaves();
    iniciarEdit();
  });

  btnSonido.addEventListener("click", (e) => {
    e.stopPropagation();
    silencio = !silencio;
    musica.muted = silencio;
    if (!silencio && musica.paused) musica.play().catch(() => {});
    btnSonido.textContent = silencio ? "🔇" : "🔊";
    btnSonido.setAttribute("aria-label", silencio ? "Activar sonido" : "Silenciar");
  });

  document.addEventListener("visibilitychange", () => {
    if (!abierto || hayCancion === false) return;
    if (document.hidden) musica.pause();
    else musica.play().catch(() => {});
  });

  // =====================================================
  //  EL EDIT: parte tranquila → "drop" → fiesta en el beat
  // =====================================================
  let iFoto = 0, iIntro = 0, iFrase = 0;
  const siguienteFoto = () => fotos[iFoto++ % fotos.length];

  function anim(el, frames, opts) {
    if (!el.animate) return null;
    return el.animate(frames, { easing: "ease-out", fill: "none", ...opts });
  }

  // Paneo lento con zoom sobre la foto (como la cámara del inicio del edit)
  function kenBurns(img) {
    if (reduceMotion) return;
    const dir = Math.random() < 0.5 ? -1 : 1;
    anim(img, [
      { transform: `scale(1.02) translate(${dir * -2}%, 1%)` },
      { transform: `scale(1.2) translate(${dir * 2}%, -1.5%)` },
    ], { duration: BEAT * BEATS_CALMA + 400, easing: "linear", fill: "forwards" });
  }

  let tipeo = null;
  function escribir(texto) {
    clearInterval(tipeo);
    caption.classList.remove("pop");
    const letras = [...texto];
    let n = 0;
    const paso = Math.max(28, Math.min(60, (BEAT * 4) / letras.length));
    caption.innerHTML = '<span class="t"></span><span class="cursor"></span>';
    const t = caption.querySelector(".t");
    tipeo = setInterval(() => {
      t.textContent = letras.slice(0, ++n).join("");
      if (n >= letras.length) clearInterval(tipeo);
    }, paso);
  }

  function popTexto() {
    clearInterval(tipeo);
    caption.textContent = frases[iFrase % frases.length];
    apodoEl.textContent = apodos.length ? apodos[iFrase % apodos.length] : "";
    iFrase++;
    anim(caption, [
      { transform: "scale(.3) rotate(-8deg)", opacity: 0 },
      { transform: "scale(1.15) rotate(3deg)", opacity: 1, offset: 0.6 },
      { transform: "scale(1) rotate(0)", opacity: 1 },
    ], { duration: 420, easing: "cubic-bezier(.2,1.4,.4,1)" });
    anim(apodoEl, [
      { transform: "translateX(-50%) scale(.5)", opacity: 0 },
      { transform: "translateX(-50%) scale(1.1)", opacity: 1, offset: 0.7 },
      { transform: "translateX(-50%) scale(1)", opacity: 1 },
    ], { duration: 380, delay: 90 });
  }

  function flash(fuerza = 0.75, dur = 220) {
    anim(flashEl, [{ opacity: fuerza }, { opacity: 0 }], { duration: dur });
  }

  function sacudir(fuerza = 10) {
    if (reduceMotion) return;
    const f = fuerza;
    anim(contenido, [
      { transform: "translate(0,0)" },
      { transform: `translate(${-f}px, ${f * 0.6}px) rotate(-1deg)` },
      { transform: `translate(${f}px, ${-f * 0.5}px) rotate(1deg)` },
      { transform: `translate(${-f * 0.6}px, ${-f * 0.4}px)` },
      { transform: `translate(${f * 0.4}px, ${f * 0.3}px)` },
      { transform: "translate(0,0)" },
    ], { duration: 320, easing: "linear" });
  }

  function golpe() {
    // "Punch" de zoom en cada beat
    if (reduceMotion) return;
    anim(centro, [
      { transform: "scale(1.07)" },
      { transform: "scale(1)" },
    ], { duration: BEAT * 0.85, easing: "cubic-bezier(.2,.8,.3,1)" });
  }

  function corte() {
    centro.classList.remove("oculto");
    gatoGrande.classList.remove("visible");
    centroImg.getAnimations && centroImg.getAnimations().forEach((a) => a.cancel());
    centroImg.src = siguienteFoto();
    ponerFondo(centroImg.getAttribute("src"));
    flash(0.55, 160);
    if (!reduceMotion) {
      anim(centroImg, [
        { transform: "scale(1.25)", filter: "brightness(1.6)" },
        { transform: "scale(1)", filter: "brightness(1)" },
      ], { duration: BEAT * 1.6, easing: "cubic-bezier(.15,.8,.3,1)" });
    }
  }

  let fuegoRosa = false;
  function fuego() {
    fuegoRosa = !fuegoRosa;
    fuegoEl.classList.toggle("fuego--rosa", fuegoRosa);
    anim(fuegoEl, [
      { opacity: 0 },
      { opacity: 0.9, offset: 0.12 },
      { opacity: 0.75, offset: 0.6 },
      { opacity: 0 },
    ], { duration: BEAT * 2, easing: "ease-in-out" });
  }

  // Corte al gatito: la foto se aparta y el gato baila grande al centro
  function momentoGatos() {
    centro.classList.add("oculto");
    gatoGrande.classList.add("visible");
    flash(0.6, 180);
    if (!reduceMotion) {
      anim(gatoGrande, [
        { transform: "translate(-50%, -50%) scale(.4) rotate(-12deg)" },
        { transform: "translate(-50%, -50%) scale(1.12) rotate(4deg)", offset: 0.6 },
        { transform: "translate(-50%, -50%) scale(1) rotate(0)" },
      ], { duration: BEAT * 1.2, easing: "cubic-bezier(.2,1.4,.4,1)" });
    }
  }

  // Fondo: la misma foto, desenfocada, para que todo combine
  let fondoActivo = 0;
  function ponerFondo(src) {
    fondoActivo = 1 - fondoActivo;
    fondos[fondoActivo].style.backgroundImage = `url("${src}")`;
    fondos[fondoActivo].classList.add("activa");
    fondos[1 - fondoActivo].classList.remove("activa");
  }

  function cambiarBailarines() {
    bailarines.forEach((img) => { img.src = siguienteFoto(); });
  }

  function drop() {
    escena.classList.remove("calma");
    escena.classList.add("fiesta");
    flash(1, 260);
    anim(burstEl, [
      { transform: "scale(.05)", opacity: 1 },
      { transform: "scale(1)", opacity: 0.9, offset: 0.5 },
      { transform: "scale(1.3)", opacity: 0 },
    ], { duration: 750, easing: "cubic-bezier(.1,.8,.3,1)" });
    sacudir(16);
    cambiarBailarines();
    corte();
    popTexto();
    fuego();
    const W = window.innerWidth, H = window.innerHeight;
    confeti(W * 0.5, H * 0.5, reduceMotion ? 20 : 60, 1.3);
  }

  function calma() {
    escena.classList.remove("fiesta");
    escena.classList.add("calma");
    apodoEl.textContent = "";
    centro.classList.remove("oculto");
    gatoGrande.classList.remove("visible");
    centroImg.src = siguienteFoto();
    ponerFondo(centroImg.getAttribute("src"));
    kenBurns(centroImg);
    escribir(intros[iIntro++ % intros.length]);
  }

  // Reloj del beat (corrige el desfase para no atrasarse)
  function iniciarEdit() {
    let fase = "calma";
    let b = 0;
    let proximo = performance.now();
    t0Gatos = proximo;
    ajustarLienzos();
    requestAnimationFrame(bailarGatos);

    const enBeat = () => {
      if (document.hidden) return; // en pausa si se cambia de app
      if (fase === "calma") {
        if (b === 0) calma();
        // Pequeño "pulso" que anticipa el drop en los últimos beats
        if (b >= BEATS_CALMA - 2) flash(0.18 + (b - (BEATS_CALMA - 2)) * 0.12, 140);
        if (++b >= BEATS_CALMA) { fase = "fiesta"; b = 0; }
        return;
      }
      // Fiesta
      if (b === 0) drop();
      else {
        golpe();
        if (b % 8 === 6) momentoGatos();
        else if (b % 2 === 0) corte();
        if (b % 4 === 0) { fuego(); popTexto(); }
        if (b % 8 === 4) sacudir(9);
        if (b % 8 === 0) cambiarBailarines();
        if (b % 16 === 0) confeti(Math.random() * window.innerWidth, window.innerHeight * 0.3, 24, 0.9);
      }
      if (++b >= BEATS_FIESTA) { fase = "calma"; b = 0; }
    };

    const bucle = () => {
      enBeat();
      proximo += BEAT;
      const ahora = performance.now();
      if (proximo < ahora - BEAT) proximo = ahora; // volvió de segundo plano
      setTimeout(bucle, Math.max(0, proximo - ahora));
    };
    bucle();
  }

  // ---------- Confeti y corazones (un solo canvas) ----------
  const canvas = $("fx");
  const ctx = canvas.getContext("2d");
  const colores = ["#ff5c8a", "#ffd1dc", "#ffffff", "#ffcf5c", "#b07cff", "#ff8a5c"];
  let particulas = [];
  let W = 0, H = 0, dpr = 1, corriendo = false, ultimo = 0;
  const MAX = reduceMotion ? 40 : 160;

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", medir);
  medir();

  function agregar(p) {
    if (particulas.length >= MAX) return;
    particulas.push(p);
    if (!corriendo) {
      corriendo = true;
      ultimo = performance.now();
      requestAnimationFrame(cuadro);
    }
  }

  function confeti(x, y, n, fuerza = 1) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = (2 + Math.random() * 6) * fuerza;
      agregar({
        tipo: "confeti",
        x, y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 4 * fuerza,
        g: 0.18,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: colores[(Math.random() * colores.length) | 0],
        vida: 1,
        decae: 0.006 + Math.random() * 0.006,
      });
    }
  }

  function corazon(x, y, opts = {}) {
    agregar({
      tipo: "corazon",
      x, y,
      vx: opts.vx ?? (Math.random() - 0.5) * 0.6,
      vy: opts.vy ?? -(0.6 + Math.random() * 0.9),
      g: opts.g ?? 0,
      s: opts.s ?? 8 + Math.random() * 10,
      fase: Math.random() * Math.PI * 2,
      color: opts.color ?? (Math.random() < 0.7 ? "#ff3d77" : "#ffffff"),
      vida: 1,
      decae: opts.decae ?? 0.004 + Math.random() * 0.003,
    });
  }

  function dibujarCorazon(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    ctx.fill();
  }

  function cuadro(t) {
    const dt = Math.min((t - ultimo) / 16.67, 3);
    ultimo = t;
    ctx.clearRect(0, 0, W, H);

    for (let i = particulas.length - 1; i >= 0; i--) {
      const p = particulas[i];
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vida -= p.decae * dt;
      if (p.vida <= 0 || p.y > H + 40 || p.y < -60) { particulas.splice(i, 1); continue; }

      ctx.globalAlpha = Math.max(0, Math.min(1, p.vida * 1.4));
      ctx.fillStyle = p.color;
      if (p.tipo === "confeti") {
        p.vx *= 0.99;
        p.rot += p.vr * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, Math.abs(Math.cos(p.rot * 2)) * p.h + 1);
        ctx.restore();
      } else {
        p.fase += 0.05 * dt;
        dibujarCorazon(p.x + Math.sin(p.fase) * 6, p.y, p.s);
      }
    }
    ctx.globalAlpha = 1;

    if (particulas.length) requestAnimationFrame(cuadro);
    else { corriendo = false; ctx.clearRect(0, 0, W, H); }
  }

  function confetiInicial() {
    const n = reduceMotion ? 30 : 90;
    confeti(W * 0.25, H * 0.35, n / 2, 1.1);
    confeti(W * 0.75, H * 0.35, n / 2, 1.1);
  }

  function iniciarCorazonesSuaves() {
    if (reduceMotion) return;
    setInterval(() => {
      if (document.hidden) return;
      corazon(Math.random() * W, H + 20);
    }, 800);
  }

  // Tocar la pantalla lanza corazones
  escena.addEventListener("pointerdown", (e) => {
    for (let i = 0; i < 10; i++) {
      const ang = Math.random() * Math.PI * 2;
      corazon(e.clientX, e.clientY, {
        vx: Math.cos(ang) * (1 + Math.random() * 2.5),
        vy: Math.sin(ang) * (1 + Math.random() * 2.5) - 1.5,
        g: 0.05,
        s: 10 + Math.random() * 10,
        decae: 0.014,
      });
    }
  });
})();
