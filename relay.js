// The relay: a helper server that passes messages along when two networks refuse a direct link
// (mobile data, school, hotel). Without it such players can't join.
//
// These come from a TURN credential at https://dashboard.metered.ca. Every player's browser needs them,
// so anyone can see them here. If somebody misuses them, delete the credential there and make a new one.
// Never put the account's Secret Key here.
const RELAY = {
  user: "7c17b34a6920e87a6076e7d1",
  pass: "w+xrr6Jc7vG82QoC",
  urls: [
    "turn:global.relay.metered.ca:80",
    "turn:global.relay.metered.ca:80?transport=tcp",
    "turn:global.relay.metered.ca:443",
    "turns:global.relay.metered.ca:443?transport=tcp",
  ],
};
