// Popcorn Pictures: short films on the whole screen. The films are in the folder film, the credits in README.md.
const FILMS = [
  { key: "poof", name: "Poof", by: "Pizza Later, made with AI" },
  { key: "owl", name: "The Owl and the Badger", by: "Google DeepMind, made with AI" },
  { key: "crab", name: "Octopus and Crab", by: "OpenAI Sora, made with AI" },
  { key: "mitten", name: "Mitten Astronaut", by: "OpenAI Sora, made with AI" },
  { key: "llama", name: "Llama Drama", by: "Blender Foundation, caminandes.com, CC BY 3.0" },
];

const Cinema = (() => {
  const $ = (id) => document.getElementById(id);
  const video = $("cinema-film");
  let env = null; let after = null; let wired = false; let on = -1;
  function put(n) {
    on = (n + FILMS.length) % FILMS.length;
    $("cinema-name").textContent = FILMS[on].name; $("cinema-by").textContent = FILMS[on].by;
    $("cinema-end").hidden = true; $("cinema-sorry").hidden = true;
    video.src = "film/" + FILMS[on].key + ".webm";
    play();
  }
  function play() {
    $("cinema-end").hidden = true;
    video.load(); // from the start
    const go = video.play();
    if (go) go.catch((e) => { if (e.name === "NotAllowedError") $("cinema-end").hidden = false; }); // it needs one more tap
  }
  function show(n, { sound, done }) { // sound: [context, output], so that the sound button works for films too
    env = { done }; after = document.activeElement;
    if (!wired) try { const [context, output] = sound(); context.createMediaElementSource(video).connect(output); wired = true; } catch (e) { wired = true; }
    $("cinema").hidden = false; $("cinema-leave").focus({ preventScroll: true });
    put(n);
  }
  function close() {
    if ($("cinema").hidden) return;
    video.pause(); video.removeAttribute("src"); video.load();
    $("cinema").hidden = true; after?.blur?.(); document.activeElement?.blur();
    const { done } = env; env = null; done?.();
  }
  video.addEventListener("ended", () => { $("cinema-end").hidden = false; $("cinema-again").focus({ preventScroll: true }); });
  video.addEventListener("error", () => { if (env && video.getAttribute("src")) { $("cinema-sorry").hidden = false; $("cinema-end").hidden = false; } });
  video.addEventListener("click", () => { if (video.ended) return; if (video.paused) video.play().catch(() => {}); else video.pause(); });
  $("cinema-leave").addEventListener("click", close);
  $("cinema-again").addEventListener("click", play);
  $("cinema-next").addEventListener("click", () => put(on + 1));
  document.addEventListener("visibilitychange", () => { if (env && document.hidden) video.pause(); });
  addEventListener("keydown", (event) => {
    if ($("cinema").hidden) return;
    event.stopImmediatePropagation(); // nothing reaches the game behind it
    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") put(on + 1);
    if (event.key === "ArrowLeft") put(on - 1);
  });
  return { show, close, get open() { return !$("cinema").hidden; }, get film() { return on; } };
})();
