// Online rooms for 2 to 4 players.
//
// One player hosts. The others connect straight to the host's browser with a
// room code, and the host passes messages along. PeerJS's free public server
// is only used to help the browsers find each other.
//
//   Net.host(name)          create a room
//   Net.join(code, name)    join a room
//   Net.leave()             leave or close the room
//   Net.send(data)          send any plain data to everyone else
//   Net.on(event, fn)       "ready" (code), "players" (list),
//                           "message" (data, fromId), "closed" (reason)
const Net = (() => {
  const MAX_PLAYERS = 4;
  const PREFIX = "hobby1-holiday-play-"; // keeps our codes apart from other apps
  const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L
  const CODE_LENGTH = 5;
  const PING_EVERY = 2000;
  const TIMEOUT = 12000;
  const JOIN_TIMEOUT = 20000;

  const handlers = {};
  let session = 0; // goes up on every host/join/leave, so old callbacks are ignored
  let peer = null;
  let links = new Map(); // player id -> { conn, seen }
  let players = []; // [{ id, name, ping }], host first
  let me = null;
  let isHost = false;
  let code = "";
  let timer = 0;
  let joinTimer = 0;

  const emit = (event, ...args) => (handlers[event] || []).forEach((fn) => fn(...args));
  const cleanName = (name) => String(name || "").trim().slice(0, 16) || "Player";
  const cleanCode = (text) => String(text || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const newCode = () =>
    [...crypto.getRandomValues(new Uint32Array(CODE_LENGTH))]
      .map((n) => LETTERS[n % LETTERS.length]).join("");

  function reset() {
    session++;
    clearInterval(timer);
    clearTimeout(joinTimer);
    const old = peer;
    peer = null;
    links = new Map();
    players = [];
    me = null;
    isHost = false;
    code = "";
    if (old) old.destroy();
  }

  function close(reason) {
    reset();
    emit("closed", reason);
  }

  const post = (conn, message) => { if (conn.open) conn.send(message); };
  const postAll = (message, exceptId) =>
    links.forEach((link, id) => { if (id !== exceptId) post(link.conn, message); });

  function sharePlayers() {
    postAll({ type: "players", players });
    emit("players", players);
  }

  function explain(error) {
    if (error.type === "peer-unavailable") return "No room found with that code.";
    if (error.type === "browser-incompatible") return "This browser can't play online.";
    if (["network", "server-error", "socket-error", "socket-closed"].includes(error.type))
      return "Can't reach the online service. Check your internet.";
    return "The connection failed. Please try again.";
  }

  function begin() {
    reset();
    if (typeof Peer === "undefined") {
      emit("closed", "The online library didn't load. Check your internet.");
      return false;
    }
    return true;
  }

  // How two browsers find a way to each other. The relay is used only when no direct way exists.
  const DIRECT = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
  let relayed = null;
  async function routes() {
    if (typeof RELAY === "undefined" || !RELAY.app || !RELAY.key) return DIRECT;
    if (relayed) return relayed;
    const stop = new AbortController();
    const late = setTimeout(() => stop.abort(), 5000);
    try {
      const answer = await fetch("https://" + RELAY.app + ".metered.live/api/v1/turn/credentials?apiKey=" + encodeURIComponent(RELAY.key), { signal: stop.signal });
      const list = await answer.json();
      if (answer.ok && Array.isArray(list) && list.length) relayed = [...DIRECT, ...list];
    } catch (error) {
      console.warn("The relay didn't answer, trying a direct link only.");
    }
    clearTimeout(late);
    return relayed || DIRECT;
  }

  // If only the matchmaking server drops, existing players stay connected.
  function keepListed(p, mine) {
    p.on("disconnected", () => {
      setTimeout(() => {
        if (mine === session && !p.destroyed && p.disconnected) p.reconnect();
      }, 2000);
    });
  }

  // ---------- host ----------
  async function host(name, attempt = 0) {
    if (!begin()) return;
    const mine = session;
    let opened = false;
    isHost = true;
    const iceServers = await routes();
    if (mine !== session) return;
    code = newCode();
    const p = (peer = new Peer(PREFIX + code, { config: { iceServers } }));
    keepListed(p, mine);

    p.on("open", (id) => {
      if (mine !== session || opened) return;
      opened = true;
      me = id;
      players = [{ id, name: cleanName(name), ping: 0 }];
      emit("ready", code);
      emit("players", players);
      timer = setInterval(checkLinks, PING_EVERY);
    });

    p.on("connection", (conn) => {
      conn.on("data", (message) => { if (mine === session) fromGuest(conn, message); });
      conn.on("close", () => { if (mine === session) dropGuest(conn); });
      conn.on("error", () => { if (mine === session) dropGuest(conn); });
    });

    p.on("error", (error) => {
      if (mine !== session) return;
      if (error.type === "unavailable-id" && !opened && attempt < 3) return host(name, attempt + 1);
      if (!opened) close(explain(error));
      else console.warn("Room warning:", error.type);
    });
  }

  function fromGuest(conn, message) {
    if (!message || typeof message !== "object") return;
    const id = conn.peer;
    const link = links.get(id);

    if (message.type === "hello" && !link) {
      if (players.length >= MAX_PLAYERS) {
        post(conn, { type: "full" });
        setTimeout(() => conn.close(), 1000);
        return;
      }
      links.set(id, { conn, seen: Date.now() });
      players = [...players, { id, name: cleanName(message.name), ping: 0 }];
      sharePlayers();
      return;
    }
    if (!link || link.conn !== conn) return;
    link.seen = Date.now();

    if (message.type === "bye") dropGuest(conn);
    if (message.type === "pong") {
      const ping = Math.max(0, Math.round(performance.now() - Number(message.at)));
      if (Number.isFinite(ping)) players = players.map((p) => (p.id === id ? { ...p, ping } : p));
    }
    if (message.type === "game") {
      postAll({ type: "game", from: id, data: message.data }, id);
      emit("message", message.data, id);
    }
  }

  function dropGuest(conn) {
    const link = links.get(conn.peer);
    if (!link || link.conn !== conn) return;
    links.delete(conn.peer);
    players = players.filter((p) => p.id !== conn.peer);
    conn.close();
    sharePlayers();
  }

  function checkLinks() {
    [...links.values()].forEach((link) => {
      if (Date.now() - link.seen > TIMEOUT) dropGuest(link.conn);
    });
    postAll({ type: "ping", at: performance.now() });
    sharePlayers();
  }

  // ---------- guest ----------
  async function join(roomCode, name) {
    if (!begin()) return;
    const mine = session;
    const wanted = cleanCode(roomCode);
    if (wanted.length !== CODE_LENGTH) return close("Room codes have " + CODE_LENGTH + " characters.");
    code = wanted;
    const iceServers = await routes();
    if (mine !== session) return;
    let seen = Date.now();
    let started = false;
    const p = (peer = new Peer({ config: { iceServers } }));
    keepListed(p, mine);
    joinTimer = setTimeout(
      () => close("Couldn't connect. One of the two networks blocks direct links. Try Wi-Fi, or let someone else make the room."),
      JOIN_TIMEOUT
    );

    p.on("open", (id) => {
      if (mine !== session || started) return;
      started = true;
      me = id;
      const conn = p.connect(PREFIX + wanted, { reliable: true });
      links.set("host", { conn, seen });
      conn.on("open", () => post(conn, { type: "hello", name: cleanName(name) }));
      conn.on("close", () => { if (mine === session) close("The room was closed."); });
      conn.on("data", (message) => {
        if (mine !== session || !message || typeof message !== "object") return;
        seen = Date.now();
        if (message.type === "full") close("That room is full.");
        if (message.type === "bye") close("The host closed the room.");
        if (message.type === "ping") post(conn, { type: "pong", at: message.at });
        if (message.type === "game") emit("message", message.data, message.from);
        if (message.type === "players") {
          const first = players.length === 0;
          players = message.players;
          if (first) {
            clearTimeout(joinTimer);
            timer = setInterval(() => {
              if (Date.now() - seen > TIMEOUT) close("Lost connection to the host.");
            }, PING_EVERY);
            emit("ready", code);
          }
          emit("players", players);
        }
      });
    });

    p.on("error", (error) => {
      if (mine !== session) return;
      if (players.length === 0) close(explain(error));
      else console.warn("Room warning:", error.type);
    });
  }

  // ---------- both ----------
  function send(data) {
    if (isHost) postAll({ type: "game", from: me, data });
    else links.forEach((link) => post(link.conn, { type: "game", data }));
  }

  function leave() {
    if (!peer) return;
    postAll({ type: "bye" });
    const old = peer;
    peer = null; // let the goodbye go out before the connection is destroyed
    setTimeout(() => old.destroy(), 300);
    close("");
  }

  addEventListener("pagehide", () => postAll({ type: "bye" }));

  return {
    MAX_PLAYERS, host, join, leave, send,
    on: (event, fn) => { (handlers[event] = handlers[event] || []).push(fn); },
    get id() { return me; },
    get isHost() { return isHost; },
    get code() { return code; },
    get players() { return players; },
  };
})();
