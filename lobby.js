// The start screen: play alone, or create or join a room, then choose a hero.
{
  const $ = (id) => document.getElementById(id);
  let copyTimer = 0;
  let solo = false;
  let guest = false; // joined through an invite, and still needs a hero
  const inviteLink = () => location.href.split("#")[0] + "#" + Net.code;
  let named = ""; // the hero whose name is in the name box

  function setBusy(busy, text = "") {
    $("create").disabled = $("join").disabled = $("solo").disabled = busy;
    $("accept").disabled = busy;
    $("status").textContent = $("invite-status").textContent = text;
  }

  function rememberName() {
    try { localStorage.setItem("hobby1-name", $("name").value); } catch (e) {}
  }

  function showRoom() {
    setBusy(false);
    $("online").hidden = solo;
    $("start").hidden = $("invited").hidden = true;
    $("room").hidden = false;
    paint();
  }

  function showStart(reason = "") {
    Game.stop();
    setBusy(false, reason);
    guest = false;
    $("room").hidden = true;
    showInvite();
  }

  // Hero buttons are made once, then only updated, so a click is never lost.
  Object.entries(Game.HEROES).forEach(([hero, info]) => {
    const button = document.createElement("button");
    const face = document.createElement("span");
    const name = document.createElement("b");
    const note = document.createElement("small");
    face.className = "face";
    name.textContent = info.name;
    button.dataset.hero = hero;
    button.append(face, name, note);
    button.addEventListener("click", () => Game.choose(hero));
    $("heroes").append(button);
  });

  const pictures = (hero, fit) => Game.layers(hero, fit).reverse().map((path) => `url(art/${path}.png)`).join(", ");

  // The wardrobe: a picture slider for each part, and any mix works.
  const DYE = { brown: "#a35263", black: "#4e446c", blonde: "#ffcb3e", pink: "#fc94b8", blue: "#4c64b0", mint: "#4cbcaa" };
  const ZOOM = { clothes: [84, 0, 0], hat: [112, -8, 6], hair: [98, -6, 4], weapon: [98, -22, -10] };
  let sliders = [];
  let shown = ""; // the hero the sliders were made for
  function fillSliders(hero) {
    shown = hero + Game.wardrobe;
    sliders = Game.PARTS.map(({ id, name, list }, slot) => makeSlider(name, list.filter(([key]) => !Game.locked(key)).map(([key, label]) => ({
      key,
      label,
      draw(thumb) {
        if (id === "colour") { thumb.classList.add("swatch"); thumb.style.setProperty("--dye", DYE[key]); return; }
        if (!key && id !== "clothes") { thumb.classList.add("none"); return; }
        if (id === "jewel" || id === "halo" || id === "glasses") return Game.goodPicture(thumb, { jewel: "jewels", halo: "halos", glasses: "shades" }[id], key);
        const [size, x, y] = ZOOM[id];
        const path = !key ? hero + "-sheet" : "outfits/" + id + "-" + hero + "-" + key + (id === "hair" ? "-" + (key === "curls" ? "brown" : "blonde") : "");
        thumb.style.background = `url(art/${path}.png) ${x}px ${y}px / auto ${size}px no-repeat`;
        if (id === "weapon" && (Object.hasOwn(BATTLE.RANGED, key) || key === "prismwand")) thumb.classList.add("ranged");
      },
    })), (key) => {
      const fit = [...Game.me.fit];
      fit[slot] = key;
      Game.dress(fit);
    }));
    $("sliders").replaceChildren(...sliders.map((s) => s.root));
  }
  $("surprise").addEventListener("click", () => {
    Game.dress(Game.PARTS.map((part) => { const list = part.list.filter(([key]) => !Game.locked(key)); return list[Math.floor(Math.random() * list.length)][0]; }));
  });
  $("closet-done").addEventListener("click", () => Game.closet(false));
  $("change").addEventListener("click", () => Game.closet(true));

  let inside = 0; // the mirror moves as long as you can see it
  function lookIn() {
    cancelAnimationFrame(inside);
    const board = $("mirror"); const hero = Game.heroes[Game.id];
    if (!hero || !board.offsetParent) return;
    const pen = board.getContext("2d");
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, 270, 270);
    pen.setTransform(3, 0, 0, 3, 135, 0);
    Game.figure(pen, hero, Game.me.fit, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.floor(performance.now() / 450) % 2, 0, 18, 72, 1);
    inside = requestAnimationFrame(lookIn);
  }

  function paint() {
    if (guest && Object.keys(Game.heroes).length) { // the host has answered: take your usual hero, or a free one
      guest = false;
      const taken = Object.values(Game.heroes);
      const free = Object.keys(Game.HEROES).filter((h) => !taken.includes(h));
      let usual = "";
      try { usual = localStorage.getItem("havoc-hero"); } catch (e) {}
      if (!Game.heroes[Net.id] && free.length) Game.choose(free.includes(usual) ? usual : free[0]);
    }
    $("logo").src = "art/ui/logo-" + Game.theme + ".png";
    const hero = Game.heroes[Game.id];
    lookIn();
    $("hero-name").disabled = !hero;
    $("hero-name").placeholder = hero ? Game.HEROES[hero].name : "";
    if (document.activeElement !== $("hero-name") || named !== hero) $("hero-name").value = Game.names[Game.id] || "";
    named = hero;
    if (hero && hero + Game.wardrobe !== shown) fillSliders(hero);
    sliders.forEach((slider, slot) => {
      slider.set(Game.me.fit[slot]);
      slider.root.hidden = (Game.PARTS[slot].id === "colour" && !Game.me.fit[2]) || Game.PARTS[slot].list.filter(([key]) => !Game.locked(key)).length < 2; // colour only matters with hair, and some things have to be bought first
    });
    document.querySelectorAll("#heroes button").forEach((button) => {
      const id = Object.keys(Game.heroes).find((key) => Game.heroes[key] === button.dataset.hero);
      const mine = Boolean(id) && id === Game.id;
      const owner = Net.players.find((p) => p.id === id);
      button.setAttribute("aria-pressed", mine);
      button.disabled = Boolean(id) && !mine;
      button.querySelector(".face").style.backgroundImage = pictures(button.dataset.hero, mine ? Game.me.fit : Game.PLAIN);
      button.querySelector("b").textContent = Game.names[id] || Game.HEROES[button.dataset.hero].name;
      button.querySelector("small").textContent = mine ? "You" : owner ? owner.name : "Free";
    });
    document.querySelectorAll("#themes button").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.theme === Game.theme);
    });
    $("joystick").textContent = "Joystick: " + (Game.joystick ? "on" : "off");
    $("joystick").setAttribute("aria-pressed", Game.joystick);
    $("sideways").hidden = !Game.canTurn;
    $("sideways").textContent = "Play sideways: " + (Game.sideways ? "on" : "off");
    $("sideways").setAttribute("aria-pressed", Game.sideways);
    $("turn-note").hidden = Game.canTurn || !matchMedia("(pointer: coarse)").matches;
    $("theme-note").textContent = "Map theme: " + { normal: "Normal", xmas: "Christmas", lunar: "Chinese New Year" }[Game.theme];
    $("enter").disabled = $("battle").disabled = $("change").disabled = !Game.heroes[Game.id];
  }
  Game.onChange = paint;

  $("themes").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) Game.setTheme(button.dataset.theme);
  });

  $("solo").addEventListener("click", () => {
    rememberName();
    solo = true;
    Game.start("solo", false);
    showRoom();
  });

  $("create").addEventListener("click", () => {
    rememberName();
    solo = false;
    setBusy(true, "Creating a room...");
    Net.host($("name").value);
  });

  function join(code) {
    rememberName();
    solo = false;
    setBusy(true, "Joining...");
    Net.join(code, $("name").value);
  }
  $("accept").addEventListener("click", () => {
    $("name").value = $("guest-name").value;
    join(location.hash.slice(1));
  });
  $("guest-name").addEventListener("keydown", (event) => { if (event.key === "Enter") $("accept").click(); });
  $("decline").addEventListener("click", () => {
    history.replaceState(null, "", location.pathname + location.search);
    setBusy(false);
    showInvite();
  });

  $("join-form").addEventListener("submit", (event) => {
    event.preventDefault();
    join($("code").value.split("#").pop()); // a whole link works too
  });

  $("hero-name").addEventListener("input", () => Game.rename($("hero-name").value));
  $("hero-name").addEventListener("keydown", (event) => { if (event.key === "Enter") $("hero-name").blur(); });

  $("joystick").addEventListener("click", () => Game.setJoystick(!Game.joystick));

  $("sideways").addEventListener("click", () => Game.setSideways(!Game.sideways));

  $("enter").addEventListener("click", () => Game.enter());
  $("battle").addEventListener("click", () => Game.toBattle());
  $("leave").addEventListener("click", () => (solo ? showStart() : Net.leave()));

  $("copy").addEventListener("click", async () => {
    const link = inviteLink();
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { // the phone's own share menu
      try {
        await navigator.share({ title: "Holiday Havoc", text: "Come and play! Room " + Net.code, url: link });
        return;
      } catch (e) { if (e.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(link);
      $("copy").textContent = "Link copied!";
    } catch (e) {
      $("copy").textContent = "Share the code instead";
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { $("copy").textContent = "Invite friends"; }, 2000);
  });

  Net.on("ready", (code) => {
    $("room-code").textContent = code;
    Game.start(Net.id, true);
    guest = !Net.isHost;
    $("qr").hidden = guest || !drawQR($("qr"), inviteLink()); // guests need the space more
    if (/^(localhost|127\.|\[::1\])/.test(location.host) || location.protocol === "file:") $("invite-note").textContent = "This link only works on this PC, until the game has a public address.";
    showRoom();
  });

  Net.on("trying", (text) => setBusy(true, text));

  Net.on("players", (players) => {
    $("count").textContent = players.length + " of " + Net.MAX_PLAYERS + " players";
    $("players").replaceChildren(...players.map((player, i) => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      const info = document.createElement("span");
      name.textContent = player.name + (player.id === Net.id ? " (you)" : "");
      info.textContent = i === 0 ? "Host" : player.ping ? player.ping + " ms" : "Connected";
      row.append(name, info);
      return row;
    }));
    Game.players(players);
  });

  Net.on("closed", (reason) => { if (!solo) showStart(reason); });

  function readInvite() {
    const invite = location.hash.slice(1);
    return /^[a-z0-9]{5}$/i.test(invite) ? invite.toUpperCase() : "";
  }
  // Opening an invite link shows only what a guest needs.
  function showInvite() {
    const code = readInvite();
    $("invite-code").textContent = code;
    $("guest-name").value = $("name").value;
    $("invited").hidden = !code;
    $("start").hidden = Boolean(code);
  }
  addEventListener("hashchange", () => { if ($("room").hidden) showInvite(); });
  try { $("name").value = localStorage.getItem("hobby1-name") || ""; } catch (e) {}
  showInvite();
  paint();
}
