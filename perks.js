// Buffs that come with everything you swap for pearls, gems and crystals.
// They work for ever from the moment it is yours, worn or not, and they add up.
// Not in the arena and not in the mini games: those stay fair.
const PERK_KINDS = {
  coins: { most: 0.6, say: (n) => "+" + Math.round(n * 100) + "% coins" },
  hit: { most: 0.8, say: (n) => "hit " + Math.round(n * 100) + "% harder" },
  tough: { most: 0.4, say: (n) => Math.round(n * 100) + "% less damage" },
  pace: { most: 0.25, say: (n) => Math.round(n * 100) + "% faster" },
  wise: { most: 0.6, say: (n) => "+" + Math.round(n * 100) + "% experience" },
  mend: { most: 5, say: (n) => "heal " + n + " a second" },
  gem: { most: 0.6, say: (n) => "+" + Math.round(n * 100) + "% gems" },
  pearl: { most: 0.6, say: (n) => "+" + Math.round(n * 100) + "% pearls" },
};
const PERKS = {
  // for pearls
  shell: ["coins", 0.03], jellyhat: ["wise", 0.06], seacrown: ["coins", 0.05],
  mermaid: ["pearl", 0.15], coral: ["coins", 0.05], jelly: ["mend", 1], wave: ["pace", 0.05], admiral: ["hit", 0.08], abyss: ["tough", 0.08], pearl: ["pearl", 0.3], seaking: ["hit", 0.15],
  // for gems
  comet: ["pace", 0.04], butterfly: ["mend", 1], crystal: ["gem", 0.2], dragon: ["hit", 0.12], galaxy: ["wise", 0.12], aurora: ["tough", 0.08], thunder: ["pace", 0.06], rainbow: ["coins", 0.1],
  // for crystals from the mine
  rubychain: ["hit", 0.06], jadestuds: ["mend", 0.5], sapphiretiara: ["wise", 0.08], amberset: ["coins", 0.06], royalset: ["coins", 0.1],
  gold: ["coins", 0.05], rose: ["mend", 0.5], frost: ["tough", 0.06], twin: ["pace", 0.04], prism: ["hit", 0.1],
};
function makePerks(has, more = () => 0) { // has(key): is it mine. more(kind): what else counts, like the islands you won
  const sum = (kind) => Math.min(PERK_KINDS[kind].most, Object.entries(PERKS).reduce((all, [key, [what, many]]) => all + (what === kind && has(key) ? many : 0), 0) + more(kind));
  const say = (key) => { const [kind, many] = PERKS[key]; const text = PERK_KINDS[kind].say(many); return text[0].toUpperCase() + text.slice(1); };
  const note = (key) => {
    if (!PERKS[key]) return "";
    const [kind, many] = PERKS[key];
    const all = sum(kind);
    return say(key) + ", for ever, even when you don't wear it." + (all > many || (all && !has(key)) ? " Now you have: " + PERK_KINDS[kind].say(all) + "." : "");
  };
  return { sum, say, note };
}
