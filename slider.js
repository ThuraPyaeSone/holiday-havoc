// A picture from art/ui, for buttons and lists.
function uiIcon(name) {
  const image = new Image();
  image.src = "art/ui/" + name + ".png";
  image.alt = "";
  image.className = "icon";
  image.draggable = false;
  return image;
}

// A picture slider: swipe it, click the arrows or a picture, or use the arrow keys.
// items: [{ key, label, draw(element) }]. Labels are read out, never shown.
function makeSlider(name, items, onPick) {
  const SIZE = 84;
  const root = document.createElement("div");
  const view = document.createElement("div");
  const strip = document.createElement("div");
  const arrows = [-1, 1].map((d) => {
    const button = document.createElement("button");
    button.className = "arrow";
    button.append(uiIcon(d < 0 ? "left" : "right"));
    button.setAttribute("aria-label", (d < 0 ? "Previous " : "Next ") + name.toLowerCase());
    button.addEventListener("click", () => go(at + d));
    return button;
  });
  let at = 0;
  let drag = null;
  root.className = "slider";
  view.className = "slider-view";
  strip.className = "slider-strip";
  view.tabIndex = 0;
  view.setAttribute("role", "slider");
  view.setAttribute("aria-label", name);
  view.setAttribute("aria-valuemin", 1);
  view.setAttribute("aria-valuemax", items.length);
  items.forEach((item) => {
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    item.draw(thumb);
    strip.append(thumb);
  });
  view.append(strip);
  root.append(arrows[0], view, arrows[1]);

  function place(shift = 0) {
    strip.style.transform = `translateX(${-at * SIZE - SIZE / 2 + shift}px)`;
  }
  function show(index) {
    at = index;
    [...strip.children].forEach((thumb, i) => thumb.classList.toggle("on", i === at));
    view.setAttribute("aria-valuenow", at + 1);
    view.setAttribute("aria-valuetext", items[at].label);
    place();
  }
  function go(index) {
    show((index + items.length) % items.length);
    onPick(items[at].key);
  }

  view.addEventListener("keydown", (event) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (d) { event.preventDefault(); go(at + d); }
  });
  view.addEventListener("pointerdown", (event) => {
    drag = { id: event.pointerId, x: event.clientX };
    strip.classList.add("held");
    try { view.setPointerCapture(event.pointerId); } catch (e) {}
  });
  const zoom = () => view.getBoundingClientRect().height / SIZE || 1; // smaller on a phone held sideways
  view.addEventListener("pointermove", (event) => { if (drag && drag.id === event.pointerId) place((event.clientX - drag.x) / zoom()); });
  const drop = (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = (event.clientX - drag.x) / zoom();
    drag = null;
    strip.classList.remove("held");
    if (event.type === "pointercancel") return place();
    const box = view.getBoundingClientRect();
    // a tap picks the picture under the finger, a swipe moves along
    const by = Math.abs(moved) < 8 ? Math.round((event.clientX - box.left - box.width / 2) / zoom() / SIZE) : -(Math.round(moved / SIZE) || Math.sign(moved));
    const next = Math.max(0, Math.min(items.length - 1, at + by));
    if (next === at) place(); else go(next);
  };
  view.addEventListener("pointerup", drop);
  view.addEventListener("pointercancel", drop);
  show(0);
  return { root, focus: () => view.focus(), set: (key) => show(Math.max(0, items.findIndex((item) => item.key === key))), get key() { return items[at].key; } };
}
