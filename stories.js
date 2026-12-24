// The TV and Popcorn Pictures: a shelf with covers, the funny shorts of shorts.js, and a bucket of popcorn.
// env: play(sound, loud), sound() gives [context, output], done()
const Stories = (() => {
  const $ = (id) => document.getElementById(id);
  const FULL = 12; // handfuls in a bucket
  let env = null;
  let film = -1; // which short, -1 is the shelf
  let shot = 0;
  let from = 0; // when this shot began
  let held = 0; // paused since
  let long = 1;
  let heard = 0; // how many sounds of this shot were played
  let beat = 0;
  let beatAt = 0;
  let turnAt = 0;
  let left = FULL;
  let streak = 0;
  let lastBite = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

  // ---------- the show ----------
  const now = () => performance.now() / 1000;
  const board = $("page-board"); const pen = board.getContext("2d");
  function halt() { cancelAnimationFrame(turnAt); turnAt = 0; held = 0; }
  function shelf() {
    halt();
    film = -1;
    $("page").hidden = true;
    $("shelf").hidden = false;
    $("covers").querySelector("button").focus({ preventScroll: true });
  }
  const readTime = (words) => 1.5 + words.length * 0.062; // seconds
  function begin(n) { // the next shot
    const { shots } = SHORTS.list[film]; const [secs, who, words] = shots[n];
    shot = n; from = now(); held = 0; heard = 0; long = Math.max(secs, readTime(words));
    $("page-who").textContent = who; $("page-who").hidden = !who;
    $("page-text").textContent = words;
    if (!calm.matches) again($("page-words"), "said");
    [...$("page-dots").children].forEach((dot, i) => { dot.className = i < n ? "on" : ""; dot.style.setProperty("--part", "0%"); });
    $("page-back").disabled = n === 0 && film === 0;
    hold(false);
  }
  function hold(on) {
    if (on && !held) held = now(); else if (!on && held) { from += now() - held; held = 0; }
    $("page-play").className = on ? "play" : "pause"; $("page-play").setAttribute("aria-label", on ? "Play" : "Pause");
  }
  function frame() {
    if (film < 0) return;
    turnAt = requestAnimationFrame(frame);
    if (held) return;
    const wide = Math.min(1280, Math.max(320, Math.round(board.clientWidth * Math.min(2, devicePixelRatio || 1)))); const high = Math.round(wide * 9 / 16);
    if (board.width !== wide) { board.width = wide; board.height = high; }
    const { shots, tune } = SHORTS.list[film]; const t = now() - from; const sounds = shots[shot][4] || [];
    SHORTS.paint(pen, wide, film, shot, calm.matches ? Math.min(t, long) * 0.6 : t, Math.min(1, t / long));
    while (heard < sounds.length && t >= sounds[heard][0]) { env.play(sounds[heard][1], 0.6); heard += 1; }
    if (now() > beatAt) { beatAt = now() + 0.17; beat = (beat + 1) % 64; env.play("drive", 0.34, tune, beat); } // a little music under it
    const dot = $("page-dots").children[shot]; if (dot) dot.style.setProperty("--part", Math.min(100, t / long * 100) + "%");
    if (t < long) return;
    if (shot + 1 < shots.length) begin(shot + 1); else if (t > long + 1.2) finished();
  }
  function finished() { env.play("page", 0.8); if (env.film !== undefined) return close(); shelf(); }
  function watch(n) {
    halt();
    film = (n + SHORTS.list.length) % SHORTS.list.length;
    $("shelf").hidden = true; $("page").hidden = false;
    $("page-name").textContent = SHORTS.list[film].name;
    $("page-dots").replaceChildren(...SHORTS.list[film].shots.map(() => document.createElement("b")));
    begin(0);
    $("page-play").focus({ preventScroll: true });
    turnAt = requestAnimationFrame(frame);
  }
  function turn(by) { // a shot further or back, past the end comes the next short
    if (film < 0) return;
    env.play("page", 0.8);
    if (shot + by >= SHORTS.list[film].shots.length) return finished();
    if (shot + by < 0) { if (film > 0) watch(film - 1); return; }
    begin(shot + by);
  }
  const pause = () => { if (film >= 0) hold(!held); };

  // ---------- popcorn ----------
  function bucket() {
    $("popcorn").firstElementChild.src = `art/ui/popcorn${Math.ceil(left / FULL * 3)}.png`;
    $("popcorn").setAttribute("aria-label", left ? "Eat popcorn" : "Fill the popcorn");
    $("popcorn").lastElementChild.textContent = left ? "Eat" : "More";
  }
  function bit(className, x, y, moves, time, wait = 0, text = "") {
    if (!text && document.querySelectorAll(".flying").length > 110) return;
    const el = document.createElement("i");
    el.className = "flying " + className;
    el.textContent = text;
    el.style.left = x + "px";
    el.style.top = y + "px";
    $("story").append(el);
    el.animate(moves, { duration: time, delay: wait, easing: "linear", fill: "both" }).onfinish = () => el.remove();
  }
  const any = (a, b) => a + Math.random() * (b - a);
  function eat() {
    if (!left) return refill();
    left -= 1;
    const now = performance.now();
    streak = now - lastBite < 1400 ? streak + 1 : 0;
    const word = left === 0 ? "BURP!" : streak > 5 ? "NOM NOM NOM!" : streak > 2 ? "MUNCH MUNCH!" : ["Crunch!", "Munch!", "Yum!", "Nom!"][left % 4];
    lastBite = now;
    bucket();
    if (calm.matches) { env.play("crunch", 0.8); return; }
    again($("popcorn"), "shaken");
    const box = $("popcorn").getBoundingClientRect();
    const x = box.left + 40;
    const y = box.top + 18;
    const mouth = [innerWidth / 2 - x, innerHeight * 0.78 - y]; // yours, just below the screen
    const many = 4 + Math.min(4, streak);
    env.play("page", 0.5);
    for (let i = 0; i < many; i += 1) { // up out of the bucket, then big and close, then gone
      const to = [mouth[0] + any(-46, 46), mouth[1] + any(-20, 24)];
      const spin = any(-300, 300);
      const up = [any(-60, 20), any(-14, -4)];
      bit("kernel k" + (i % 2), x, y, [
        { transform: "translate(0,0) scale(.7)", easing: "ease-out" },
        { transform: `translate(${up[0]}px,${up[1]}px) rotate(${spin * 0.3}deg) scale(1.2)`, offset: 0.3, easing: "ease-in" },
        { transform: `translate(${to[0]}px,${to[1]}px) rotate(${spin}deg) scale(${any(3, 4.4)})`, opacity: 1, offset: 0.94 },
        { transform: `translate(${to[0]}px,${to[1]}px) rotate(${spin}deg) scale(.4)`, opacity: 0 },
      ], 520, i * 32);
    }
    setTimeout(() => {
      if ($("story").hidden) return;
      env.play("crunch", 0.9);
      if (navigator.vibrate) navigator.vibrate([18, 30, 18]);
      const cx = innerWidth / 2;
      const cy = innerHeight * 0.78;
      for (let i = 0; i < 16; i += 1) { // crumbs
        const a = any(-Math.PI, 0);
        const far = any(50, 150);
        const dx = Math.cos(a) * far;
        const dy = Math.sin(a) * far;
        bit("crumb", cx, cy, [
          { transform: "translate(0,0) scale(1.4)", opacity: 1, easing: "ease-out" },
          { transform: `translate(${dx}px,${dy}px) rotate(200deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
          { transform: `translate(${dx * 1.3}px,${dy + 170}px) rotate(420deg)`, opacity: 0 },
        ], any(600, 950));
      }
      document.querySelectorAll(".yum").forEach((el) => el.remove()); // one word at a time
      const tilt = any(-9, 9);
      bit("yum", cx, cy - 70, [
        { transform: `translate(-50%,0) rotate(${tilt}deg) scale(.2)`, opacity: 0, easing: "ease-out" },
        { transform: `translate(-50%,-18px) rotate(${tilt}deg) scale(1.25)`, opacity: 1, offset: 0.2 },
        { transform: `translate(-50%,-22px) rotate(${tilt}deg) scale(1)`, opacity: 1, offset: 0.65 },
        { transform: `translate(-50%,-60px) rotate(${tilt}deg) scale(1)`, opacity: 0 },
      ], 950, 0, word);
      if (word === "BURP!") setTimeout(() => env.play("burp", 0.8), 260);
    }, 500);
  }
  function refill() { // a new bucket pops, and it rains popcorn
    left = FULL;
    streak = 0;
    bucket();
    env.play("popping", 0.9);
    if (calm.matches) return;
    again($("popcorn"), "shaken");
    document.querySelectorAll(".kernel, .crumb").forEach((el) => el.remove());
    for (let i = 0; i < 34; i += 1) {
      const size = any(1, 2.6);
      bit("kernel k" + (i % 2), any(0, innerWidth), -30, [
        { transform: `scale(${size})` },
        { transform: `translate(${any(-50, 50)}px,${innerHeight + 90}px) rotate(${any(-700, 700)}deg) scale(${size})` },
      ], any(900, 1700), any(0, 700));
    }
  }

  function start(given) { // film: start with this one, and stop after it
    env = given;
    left = FULL;
    streak = 0;
    bucket();
    SHORTS.ready();
    covers();
    $("story").hidden = false;
    if (env.film !== undefined) watch(env.film); else shelf();
  }
  function close() {
    if ($("story").hidden) return;
    halt();
    film = -1;
    $("story").hidden = true;
    document.querySelectorAll(".flying").forEach((el) => el.remove());
    document.activeElement?.blur();
    env.done();
  }

  let painted = false;
  function covers() { // the best moment of every short
    if (painted) return; painted = true;
    const paint = () => SHORTS.list.forEach((one, n) => { const pic = $("covers").children[n].firstElementChild; const p = pic.getContext("2d"); SHORTS.paint(p, pic.width, n, one.cover, one.at, 0.5); });
    $("covers").replaceChildren(...SHORTS.list.map((one, n) => {
      const button = document.createElement("button"); const pic = document.createElement("canvas"); pic.width = 640; pic.height = 360;
      const name = document.createElement("span"); name.textContent = one.name; button.append(pic, name);
      button.addEventListener("click", () => watch(n));
      return button;
    }));
    Promise.all(Object.keys(SHORTFEET).map((key) => new Promise((done) => { const pic = SHORTS.art(key); if (pic.complete) done(); else { pic.addEventListener("load", done); pic.addEventListener("error", done); } }))).then(() => document.fonts.load("20px Havoc")).then(paint, paint);
  }
  $("page-next").addEventListener("click", () => turn(1));
  $("page-back").addEventListener("click", () => turn(-1));
  $("page-play").addEventListener("click", pause);
  $("page-pic").addEventListener("click", pause);
  $("story-leave").addEventListener("click", close);
  $("popcorn").addEventListener("click", eat);
  document.addEventListener("visibilitychange", () => { if (film >= 0 && document.hidden) hold(true); });
  addEventListener("keydown", (event) => {
    if ($("story").hidden) return;
    event.stopImmediatePropagation(); // nothing reaches the game behind it
    const key = event.key.toLowerCase();
    if (key === "escape") close();
    if (key === "arrowright") turn(1);
    if (key === "arrowleft") turn(-1);
    if (key === "p" && !event.repeat) eat();
  });

  return { start, close, get open() { return !$("story").hidden; }, get page() { return film < 0 ? null : [film, shot, held]; }, get popcorn() { return left; }, watch, begin };
})();
