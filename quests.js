// Three small goals a day. They are the same for everyone, unless one needs a pet
// or a vehicle you don't have.
const QUESTS = {
  fish: { icon: "fish", need: 5, text: "Catch 5 fish" },
  bubbles: { icon: "bubbles", need: 2, text: "Catch 2 fish in the bubbles" },
  perfect: { icon: "perfect", need: 1, text: "Make a perfect catch" },
  night: { icon: "night", need: 2, text: "Catch 2 fish at night" },
  ko: { icon: "ko", need: 5, text: "Knock out 5 rivals" },
  mob: { icon: "mob", need: 8, text: "Beat 8 monsters" },
  win: { icon: "score", need: 1, text: "Win a match or a contest" },
  boss: { icon: "boss", need: 1, text: "Beat King Pinch" },
  game: { icon: "game", need: 3, text: "Play 3 mini games" },
  eat: { icon: "eat", need: 2, text: "Cook and eat 2 dishes" },
  visit: { icon: "visit", need: 3, text: "Visit 3 other homes" },
  emote: { icon: "e0", need: 5, text: "Send 5 emotes" },
  decor: { icon: "decor", need: 3, text: "Move 3 things in your home" },
  pat: { icon: "pat", need: 5, text: "Pat your pet 5 times", owns: "pet" },
  feed: { icon: "melon", need: 6, text: "Feed 6 zoo animals" },
  pick: { icon: "fruit_heart", need: 5, text: "Pick 5 fruits" },
  chest: { icon: "chest", need: 2, text: "Open 2 treasure chests" },
  photo: { icon: "camera", need: 2, text: "Take 2 zoo photos" },
  drive: { icon: "drive", need: 6000, text: "Go for a long drive", owns: "ride" },
};

// env: load(), save(text), owns(kind), done(id, all)
function makeQuests(env) {
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  let day = "";
  let list = []; // { id, have }
  const seen = new Set(); // homes visited today, for "visit"

  function fresh() {
    let seed = [...today()].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const pool = Object.keys(QUESTS).filter((id) => !QUESTS[id].owns || env.owns(QUESTS[id].owns));
    list = [];
    while (list.length < 3) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      list.push({ id: pool.splice((seed >>> 8) % pool.length, 1)[0], have: 0 });
    }
    seen.clear();
  }
  const save = () => env.save([day, ...list.map((q) => q.id + ":" + Math.floor(q.have))].join(","));
  function check() {
    if (day === today()) return;
    const [saved, ...rest] = (env.load() || "").split(",");
    day = today();
    const old = rest.map((part) => part.split(":")).filter(([id]) => Object.hasOwn(QUESTS, id)).map(([id, have]) => ({ id, have: Math.max(0, Math.min(QUESTS[id].need, Number(have) || 0)) }));
    if (saved === day && old.length === 3) { list = old; return; }
    fresh();
    save();
  }
  function did(id, many = 1, key = "") {
    check();
    const quest = list.find((q) => q.id === id);
    if (!quest || quest.have >= QUESTS[id].need) return;
    if (key) { if (seen.has(key)) return; seen.add(key); }
    const before = Math.floor(quest.have / 500);
    quest.have = Math.min(QUESTS[id].need, quest.have + many);
    if (id !== "drive" || quest.have >= QUESTS[id].need || Math.floor(quest.have / 500) !== before) save();
    if (quest.have >= QUESTS[id].need) env.done(id, list.every((q) => q.have >= QUESTS[q.id].need));
  }
  return { did, get list() { check(); return list; } };
}
