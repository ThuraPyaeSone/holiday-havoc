// Everything you own is kept on this device by itself. Here you can also take it with
// you: as a file, or as a code to paste on another phone or PC.
const Save = (() => {
  const $ = (id) => document.getElementById(id);
  const MARK = "HAVOC1.";
  const good = (key) => /^havoc-[a-z0-9-]{1,40}$/.test(key) || key === "hobby1-name";
  function all(photos) {
    const data = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (good(key) && (photos || key !== "havoc-photos")) data[key] = localStorage.getItem(key);
    }
    return { game: "holiday-havoc", version: 1, saved: new Date().toISOString(), data };
  }
  const code = () => MARK + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(all(false)))));
  // Gives back the saved values, or null if this is not a save. Nothing is changed yet.
  function read(text) {
    try {
      text = text.trim();
      if (text.startsWith(MARK)) text = new TextDecoder().decode(Uint8Array.from(atob(text.slice(MARK.length).replace(/\s/g, "")), (ch) => ch.charCodeAt(0)));
      const save = JSON.parse(text);
      if (save.game !== "holiday-havoc" || save.version !== 1 || typeof save.data !== "object" || !save.data) return null;
      const data = {};
      for (const [key, value] of Object.entries(save.data)) {
        if (!good(key) || typeof value !== "string") return null;
        if (key === "havoc-photos") {
          const photos = JSON.parse(value);
          if (!Array.isArray(photos) || !photos.every((o) => o && typeof o.text === "string" && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(o.src))) continue;
        } else if (value.length > 20000) return null;
        data[key] = value;
      }
      return Object.keys(data).length ? { data, saved: save.saved } : null;
    } catch (e) { return null; }
  }
  function load({ data }) {
    const before = all(true).data;
    const put = (values) => {
      Object.keys(all(true).data).forEach((key) => localStorage.removeItem(key));
      Object.keys(values).sort((a, b) => (a === "havoc-photos") - (b === "havoc-photos")).forEach((key) => localStorage.setItem(key, values[key]));
    };
    try { put(data); } catch (e) { put(before); return false; } // no room: as it was
    return true;
  }

  const say = (text) => { $("save-note").textContent = text; };
  let found = null;
  function offer(save) {
    found = save;
    $("save-sure").hidden = !save;
    if (!save) return say("That isn't a Holiday Havoc save. Check that you copied all of it.");
    const day = new Date(save.saved);
    say("Save found: " + Number(save.data["havoc-coins"] || 0).toLocaleString("en") + " coins" + (Number.isNaN(day.getTime()) ? "" : ", from " + day.toLocaleString([], { dateStyle: "medium", timeStyle: "short" })) + ". It replaces what is on this device now.");
    $("save-sure").focus();
  }
  const usual = "Your game saves itself on this device. Take it to another phone or PC with a file or a code.";
  function show(on) {
    $("save").hidden = !on;
    found = null;
    $("save-sure").hidden = true;
    $("save-text").value = "";
    say(usual);
    if (on) $("save-file").focus();
  }
  const keep = () => { try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {} }; // ask the browser not to clear it
  document.querySelectorAll(".to-save").forEach((button) => button.addEventListener("click", () => show(true)));
  $("save-done").addEventListener("click", () => show(false));
  $("save").addEventListener("keydown", (event) => { event.stopPropagation(); if (event.key === "Escape") show(false); });
  $("save-file").addEventListener("click", () => {
    keep();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(all(true))], { type: "application/json" }));
    link.download = "holiday-havoc-save-" + new Date().toISOString().slice(0, 10) + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    say("Saved as " + link.download + ".");
  });
  $("save-code").addEventListener("click", async () => {
    keep();
    const text = code();
    try { await navigator.clipboard.writeText(text); say("Code copied! Paste it here on your other device. Zoo photos only travel in the file."); } catch (e) {
      $("save-text").value = text; $("save-text").select();
      say("Copy the code below, and paste it here on your other device.");
    }
  });
  $("save-open").addEventListener("click", () => $("save-pick").click());
  $("save-pick").addEventListener("change", async () => {
    const [file] = $("save-pick").files;
    $("save-pick").value = "";
    if (file) offer(file.size < 12e6 ? read(await file.text()) : null);
  });
  $("save-text").addEventListener("input", () => { if ($("save-text").value.trim().length > 20) offer(read($("save-text").value)); });
  $("save-sure").addEventListener("click", () => {
    if (!found) return;
    if (load(found)) location.reload(); else say("There isn't enough room on this device for that save.");
  });
  return { read, code, all, load, show };
})();
