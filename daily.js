// A gift for every day you play. Seven days in a row fill the chest.
const GIFTS = [100, 150, 200, 300, 450, 700, 2000];
function makeDaily(env) {
  const $ = (id) => document.getElementById(id);
  const key = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString("en-CA"); };
  let [last, row] = (env.store("daily") || "").split(",");
  row = Math.max(0, Math.floor(Number(row)) || 0);
  const ready = () => last !== key();
  const next = () => (last === key(1) ? row % GIFTS.length : 0); // a missed day starts again
  let wait = 1.6;
  function show() {
    const now = next();
    $("daily-days").replaceChildren(...GIFTS.map((many, i) => {
      const li = document.createElement("li"); const coin = document.createElement("img"); const b = document.createElement("b"); const small = document.createElement("small");
      li.className = i < now ? "had" : i === now ? "now" : ""; coin.src = i === 6 ? "art/ui/chest.png" : "art/ui/coin.png"; coin.alt = ""; coin.onerror = () => { coin.src = "art/ui/coin.png"; };
      small.textContent = i < now ? "\u2713" : "Day " + (i + 1); b.textContent = many.toLocaleString("en"); li.append(small, coin, b); return li;
    }));
    $("daily-note").textContent = now === 6 ? "The big one: coins and 10 gems!" : "Come back tomorrow for " + GIFTS[now + 1].toLocaleString("en") + ".";
    const dot = document.createElement("i"); dot.className = "coin";
    $("daily-take").replaceChildren(dot, "Take " + GIFTS[now].toLocaleString("en"));
    env.panel("daily");
  }
  function take() {
    if (!ready()) return env.panel("");
    const now = next();
    row = now + 1; last = key(); env.store("daily", last + "," + row);
    env.earn(GIFTS[now]); if (now === 6) env.gems(10);
    env.play("treasure"); env.play("coin", 1); env.panel("");
  }
  $("daily-take").addEventListener("click", take);
  return { step(dt) { if (ready() && (wait -= dt) <= 0) { wait = 60; show(); } }, take, show, get ready() { return ready(); } };
}
