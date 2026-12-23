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
//                           "message" (data, fromId), "closed" (reason),
//                           "trying" (text) while joining
const Net = (() => {
  const MAX_PLAYERS = 4;
  const PREFIX = "hobby1-holiday-play-"; // keeps our codes apart from other apps
  const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L
  const CODE_LENGTH = 5;
  const PING_EVERY = 2000;
  const TIMEOUT = 30000; // long enough to answer a message in another app
  const TRY_FOR = 15000; // one try to join
  const ANSWER_IN = 8000; // no answer at all by then: try again
  const TRIES = 5; // the last ones go through the relay only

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

  // A phone puts the game to sleep when you switch apps, and then nobody can find the room.
  // So sign in again as soon as you're back, and keep the screen on while you're in a room.
  let awake = null;
  async function stayAwake() {
    try { if (peer && !document.hidden && navigator.wakeLock && (!awake || awake.released)) awake = await navigator.wakeLock.request("screen"); } catch (e) {}
  }
  let slept = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { slept = Date.now(); return; }
    stayAwake();
    links.forEach((link) => { link.seen = Date.now(); }); // nobody could be heard while asleep
    if (!isHost || !peer || peer.destroyed) return;
    if (peer.disconnected) peer.reconnect();
    else if (peer.open && Date.now() - slept > 4000) peer.disconnect(); // the line may be dead: keepListed signs in again
  });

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
    if (awake) awake.release().catch(() => {});
    awake = null;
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
  const ROUTES = typeof RELAY !== "undefined" && RELAY.user && RELAY.pass
    ? [...DIRECT, { urls: RELAY.urls, username: RELAY.user, credential: RELAY.pass }] : DIRECT;

  // If only the matchmaking server drops, existing players stay connected.
  function keepListed(p, mine) {
    p.on("disconnected", () => {
      setTimeout(() => {
        if (mine === session && !p.destroyed && p.disconnected) p.reconnect();
      }, 700);
    });
  }

  // ---------- host ----------
  function host(name, attempt = 0) {
    if (!begin()) return;
    const mine = session;
    let opened = false;
    isHost = true;
    code = newCode();
    const p = (peer = new Peer(PREFIX + code, { config: { iceServers: ROUTES } }));
    keepListed(p, mine);

    p.on("open", (id) => {
      if (mine !== session || opened) return;
      opened = true;
      me = id;
      stayAwake();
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
  function join(roomCode, name, attempt = 0) {
    if (!begin()) return;
    const mine = session;
    const wanted = cleanCode(roomCode);
    if (wanted.length !== CODE_LENGTH) return close("Room codes have " + CODE_LENGTH + " characters.");
    code = wanted;
    const link = { conn: null, seen: Date.now() };
    let started = false;
    let trying = true;
    const relayOnly = attempt >= 2 && ROUTES.length > 1;
    const p = (peer = new Peer({ config: { iceServers: ROUTES, ...(relayOnly ? { iceTransportPolicy: "relay" } : {}) } }));
    keepListed(p, mine);
    const answered = () => Boolean(link.conn && link.conn.peerConnection && link.conn.peerConnection.remoteDescription);
    function again(reason, wait = 0) { // one more try, or say what really went wrong
      if (mine !== session || !trying) return;
      trying = false;
      clearTimeout(joinTimer);
      if (attempt + 1 >= TRIES) return close(reason);
      emit("trying", "Still trying... (" + (attempt + 2) + " of " + TRIES + ") Ask your friend to keep the game open on the screen.");
      joinTimer = setTimeout(() => { if (mine === session) join(roomCode, name, attempt + 1); }, wait);
    }
    const stuck = () => again(!started ? "Can't reach the online service. Check your internet."
      : answered() ? "Your friend's game answered, but the two networks can't connect. Try mobile data instead of Wi-Fi, or the other way round."
        : "Your friend's game isn't answering. It has to stay open on their screen. Ask them to open it again, then join once more.");
    joinTimer = setTimeout(() => { if (answered()) joinTimer = setTimeout(stuck, TRY_FOR - ANSWER_IN); else stuck(); }, ANSWER_IN);

    p.on("open", (id) => {
      if (mine !== session || started) return;
      started = true;
      me = id;
      const conn = (link.conn = p.connect(PREFIX + wanted, { reliable: true }));
      links.set("host", link);
      conn.on("error", stuck);
      conn.on("open", () => post(conn, { type: "hello", name: cleanName(name) }));
      conn.on("close", () => { if (mine !== session) return; if (players.length) close("The room was closed."); else stuck(); });
      conn.on("data", (message) => {
        if (mine !== session || !message || typeof message !== "object") return;
        link.seen = Date.now();
        if (message.type === "full") close("That room is full.");
        if (message.type === "bye") close("The host closed the room.");
        if (message.type === "ping") post(conn, { type: "pong", at: message.at });
        if (message.type === "game") emit("message", message.data, message.from);
        if (message.type === "players") {
          const first = players.length === 0;
          players = message.players;
          if (first) {
            trying = false;
            clearTimeout(joinTimer);
            stayAwake();
            timer = setInterval(() => {
              if (Date.now() - link.seen > TIMEOUT) close("Lost connection to the host.");
            }, PING_EVERY);
            emit("ready", code);
          }
          emit("players", players);
        }
      });
    });

    p.on("error", (error) => {
      if (mine !== session) return;
      if (players.length === 0) {
        if (error.type === "browser-incompatible") close(explain(error));
        else again(error.type === "peer-unavailable" ? "No open room with that code. Check the code, or ask your friend to make a new room." : explain(error), 2500);
      }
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
