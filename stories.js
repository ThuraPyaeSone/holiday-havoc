// The bedtime stories on the TV, played like a little show: the words are in
// stories-data.js, the pictures (a and b take turns) come from art/draw_stories.py.

// Says one line. Gives back true when it was spoken to the end. The voices are recordings in
// audio/stories/ (art/record_voices.py). If one can't be loaded, the voice that is built into
// the phone or computer reads the line.
const Reader = (() => {
  const box = window.speechSynthesis;
  const kept = () => { try { return localStorage.getItem("havoc-voice") !== "off"; } catch (e) { return true; } };
  let on = kept();
  let dead = !box; // some browsers have the button for it, but never say a word
  let stopNow = () => {};
  let holding = null; // some browsers drop a sentence that nothing holds on to
  // The nicest English voice this device has.
  function best() {
    const list = box.getVoices().filter((v) => /^en/i.test(v.lang));
    const rank = (v) => (/natural|neural|premium|enhanced/i.test(v.name) ? 8 : 0) + (/google|samantha|aria|jenny|libby|sonia|serena|karen|moira/i.test(v.name) ? 4 : 0) + (/zira|catherine|hazel|susan|linda|heera|female/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
    return list.sort((a, b) => rank(b) - rank(a))[0];
  }
  if (box) box.getVoices(); // starts loading them

  // The recordings go through the sound of the game: phones let that play after one tap.
  let sound = null; // gives [context, where to]
  const loaded = {};
  function load(file) {
    loaded[file] = loaded[file] || fetch(file)
      .then((got) => { if (!got.ok) throw new Error(got.status); return got.arrayBuffer(); })
      .then((bytes) => sound()[0].decodeAudioData(bytes));
    loaded[file].catch(() => { delete loaded[file]; });
    return loaded[file];
  }
  async function played(file) {
    let stopped = false;
    stopNow = () => { stopped = true; };
    let clip;
    try { clip = await Promise.race([load(file), new Promise((_, no) => setTimeout(no, 6000))]); } catch (e) { return stopped ? false : null; }
    if (stopped) return false;
    return new Promise((done) => {
      const [out, to] = sound();
      const source = out.createBufferSource();
      source.buffer = clip;
      source.connect(to);
      const late = setTimeout(() => done(true), clip.duration * 1000 + 1500); // if the sound is asleep
      stopNow = () => { clearTimeout(late); done(false); try { source.stop(); } catch (e) {} };
      source.onended = () => { clearTimeout(late); done(true); };
      source.start();
    });
  }
  const spoken = (words, who) => new Promise((done) => {
    const one = new SpeechSynthesisUtterance(words.replace(/\.\.\./g, ", ").replace(/[A-Z]{3,}/g, (w) => w[0] + w.slice(1).toLowerCase()));
    const voice = best();
    let started = false;
    holding = one;
    if (voice) one.voice = voice;
    one.lang = voice ? voice.lang : "en-US";
    one.rate = who.rate;
    one.pitch = who.pitch;
    const late = setTimeout(() => done(started), 5000 + words.length * 160);
    const end = (value) => { clearTimeout(late); done(value); };
    stopNow = () => { box.cancel(); end(false); };
    one.onstart = () => { started = true; };
    one.onend = () => { if (!started) dead = true; end(started); };
    one.onerror = () => end(false);
    box.speak(one);
  });
  async function say(words, who, file) {
    stop();
    if (!on) return false;
    const heard = sound ? await played(file) : null;
    if (heard !== null) return heard;
    return dead ? false : spoken(words, who);
  }
  function stop() { const quiet = stopNow; stopNow = () => {}; quiet(); }
  const ready = (files) => { if (on && sound) files.forEach((file) => load(file).catch(() => {})); };
  return { say, stop, ready, set sound(v) { sound = v; }, get can() { return !!sound || !dead; }, get on() { return on; }, get holding() { return holding; }, set on(v) { on = v; try { localStorage.setItem("havoc-voice", v ? "on" : "off"); } catch (e) {} if (!v) stop(); } };
})();

// The whole screen: a shelf with covers, the show, and a bucket of popcorn.
// env: play(sound, loud), sound() gives [context, output], done()
const Stories = (() => {
  const $ = (id) => document.getElementById(id);
  const FULL = 12; // handfuls in a bucket
  let env = null;
  let story = null;
  let page = 0;
  let line = 0;
  let show = 0; // only the newest show goes on
  let wake = () => {};
  let left = FULL;
  let streak = 0;
  let lastBite = 0;
  let beat = 0;
  let tune = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const src = (key, n, frame) => `art/stories/${key}${n + 1}${frame}.png`;
  const said = (n, i) => `audio/stories/${story.key}${n + 1}-${i + 1}.mp3`;
  const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

  // ---------- the show ----------
  function voice() {
    $("voice").hidden = !Reader.can;
    $("voice").setAttribute("aria-pressed", Reader.on);
    $("voice").setAttribute("aria-label", Reader.on ? "Voice on" : "Voice off");
    $("voice").firstElementChild.src = `art/ui/${Reader.on ? "voice" : "voice_off"}.png`;
  }
  const rest = (ms) => new Promise((done) => { const t = setTimeout(done, ms); wake = () => { clearTimeout(t); done(); }; });
  function halt() { show += 1; Reader.stop(); wake(); }
  function shelf() {
    halt();
    story = null;
    clearInterval(tune);
    $("page").hidden = true;
    $("shelf").hidden = false;
    $("covers").querySelector("button").focus({ preventScroll: true });
  }
  function picture() {
    const [a, b] = $("page-pic").children;
    a.src = src(story.key, page, "a");
    b.src = src(story.key, page, "b");
    $("page-dots").replaceChildren(...story.pages.map((_, i) => { const dot = document.createElement("b"); dot.className = i === page ? "on" : ""; return dot; }));
    $("page-back").disabled = page === 0;
    const last = page === story.pages.length - 1;
    $("page-next").firstElementChild.src = `art/ui/${last ? "done" : "right"}.png`;
    $("page-next").setAttribute("aria-label", last ? "The end" : "Next page");
    if (!calm.matches) again($("page-pic"), "fresh");
    if (!last) ["a", "b"].forEach((frame) => { new Image().src = src(story.key, page + 1, frame); }); // ready for the next page
  }
  // Every line in turn, then the next page by itself.
  async function perform(from = 0) {
    halt();
    const mine = show;
    if (!from) picture();
    const lines = story.pages[page];
    Reader.ready(lines.map((_, i) => said(page, i)).concat((story.pages[page + 1] || []).map((_, i) => said(page + 1, i))));
    for (line = from; line < lines.length; line += 1) {
      const [who, words, move, sound] = lines[line];
      const { name, colour } = CAST[who];
      $("page-who").textContent = name;
      $("page-who").style.background = colour;
      $("page-who").hidden = !name;
      $("page-text").textContent = words;
      if (!calm.matches) {
        again($("page-words"), "said");
        ["hop", "shake", "zoom"].forEach((one) => $("page-pic").classList.remove(one));
        if (move) again($("page-pic"), move);
      }
      if (sound) env.play(sound, 0.6);
      const began = performance.now();
      await rest(line || from ? 120 : 450);
      if (mine !== show) return;
      const heard = await Reader.say(words, CAST[who], said(page, line));
      if (mine !== show) return;
      voice();
      const needed = heard ? 0 : 900 + words.length * 62; // time to read it yourself
      await rest(Math.max(380, needed - (performance.now() - began)));
      if (mine !== show) return;
    }
    line = lines.length - 1;
    if (page === story.pages.length - 1) return;
    await rest(600);
    if (mine === show) turn(1);
  }
  function read(n) {
    story = STORIES[n];
    page = 0;
    $("shelf").hidden = true;
    $("page").hidden = false;
    env.play("lullaby", Reader.can && Reader.on ? 0.3 : 0.7); // softer under the voice
    clearInterval(tune);
    tune = setInterval(() => { if (!document.hidden) env.play("lullaby", Reader.can && Reader.on ? 0.22 : 0.45); }, 9000);
    $("page-next").focus({ preventScroll: true });
    perform();
  }
  function turn(by) {
    if (!story) return;
    if (page + by >= story.pages.length) { env.play("page", 0.8); return shelf(); }
    if (page + by < 0) return;
    page += by;
    env.play("page", 0.8);
    perform();
  }
  // A tap on the picture goes to the next line.
  function skip() {
    if (!story) return;
    if (line + 1 < story.pages[page].length) perform(line + 1); else turn(1);
  }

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

  function start(given) {
    env = given;
    Reader.sound = env.sound;
    left = FULL;
    streak = 0;
    bucket();
    voice();
    $("story").hidden = false;
    clearInterval(beat);
    if (!calm.matches) beat = setInterval(() => $("story").classList.toggle("b"), 480);
    shelf();
  }
  function close() {
    if ($("story").hidden) return;
    clearInterval(beat);
    clearInterval(tune);
    halt();
    story = null;
    $("story").hidden = true;
    document.querySelectorAll(".flying").forEach((el) => el.remove());
    document.activeElement?.blur();
    env.done();
  }

  const COVER = { moon: 2, bao: 2, bear: 4 }; // the funniest page
  STORIES.forEach((one, n) => {
    const button = document.createElement("button");
    const pic = document.createElement("img");
    pic.src = src(one.key, COVER[one.key], "a");
    pic.alt = "";
    pic.loading = "lazy";
    button.append(pic, one.name);
    button.addEventListener("click", () => read(n));
    $("covers").append(button);
  });
  $("page-next").addEventListener("click", () => turn(1));
  $("page-back").addEventListener("click", () => turn(-1));
  $("page-pic").addEventListener("click", skip);
  $("story-leave").addEventListener("click", close);
  $("popcorn").addEventListener("click", eat);
  $("voice").addEventListener("click", () => { Reader.on = !Reader.on; voice(); if (story) perform(line); });
  document.addEventListener("visibilitychange", () => { if (!story) return; if (document.hidden) halt(); else perform(line); });
  addEventListener("pagehide", Reader.stop);
  addEventListener("keydown", (event) => {
    if ($("story").hidden) return;
    event.stopImmediatePropagation(); // nothing reaches the game behind it
    const key = event.key.toLowerCase();
    if (key === "escape") close();
    if (key === "arrowright") turn(1);
    if (key === "arrowleft") turn(-1);
    if (key === "p" && !event.repeat) eat();
    if (key === "v" && !event.repeat && Reader.can) $("voice").click();
  });

  return { start, close, get open() { return !$("story").hidden; }, get page() { return story ? [story.key, page, line] : null; }, get popcorn() { return left; } };
})();
