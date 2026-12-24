// A row of quick amounts with a box to type your own. Used for the horses, the casino and donations.
const AMOUNT = { most: 1e12 };
const amountOf = (text) => { // "25,000", "25k" and "2.5m" all work
  const [, n, unit] = /^([\d.]+)([kmb]?)/.exec(String(text).toLowerCase().replace(/[\s,]/g, "")) || [];
  return Math.min(AMOUNT.most, Math.floor(Number(n) * ({ k: 1e3, m: 1e6, b: 1e9 }[unit] || 1)) || 0);
};
const amountShort = (n) => (n >= 1e6 ? n / 1e6 + "M" : n >= 1e3 ? n / 1e3 + "K" : String(n));
function amountBox(value, changed, name = "Your own amount") {
  const box = document.createElement("label"); box.className = "own-amount";
  const dot = document.createElement("i"); dot.className = "coin";
  const input = document.createElement("input"); Object.assign(input, { type: "text", inputMode: "numeric", autocomplete: "off", maxLength: 17, placeholder: "Type" }); input.setAttribute("aria-label", name);
  const show = (n) => { input.value = n ? n.toLocaleString("en") : ""; };
  input.addEventListener("input", () => { const n = amountOf(input.value); if (/^[\d,\s]*$/.test(input.value)) { const end = input.value.length - input.selectionStart; show(n); const at = Math.max(0, input.value.length - end); input.setSelectionRange(at, at); } changed(n); });
  input.addEventListener("focus", () => input.select());
  input.addEventListener("change", () => show(amountOf(input.value)));
  input.addEventListener("keydown", (event) => { if (event.key === "Enter") input.blur(); if (event.key !== "Escape") event.stopPropagation(); });
  box.append(dot, input); show(value);
  return { box, input, show };
}
// steps: the quick amounts. have(): what you own. changed(n)
function amountRow(root, steps, start, have, changed) {
  let value = start;
  const pick = (n) => { value = n; mark(); changed(n); };
  const own = amountBox(start, (n) => { value = n; mark(); changed(n); });
  const buttons = [...steps, "all"].map((n) => { const b = document.createElement("button"); b.type = "button"; b.dataset.n = n; b.textContent = n === "all" ? "All" : amountShort(n); b.addEventListener("click", () => { const many = n === "all" ? Math.min(AMOUNT.most, Math.floor(have())) : n; own.show(many); pick(many); }); return b; });
  const mark = () => buttons.forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.n) === value));
  root.classList.add("amounts"); root.replaceChildren(own.box, ...buttons); mark();
  return { get value() { return value; } };
}
