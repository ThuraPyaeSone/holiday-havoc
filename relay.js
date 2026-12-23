// The relay: a helper server that passes messages along when two networks refuse a direct link
// (mobile data, school, hotel, and often another country). Without it such players can't join.
//
// To turn it on: make a free account at https://dashboard.metered.ca/signup, add a TURN credential,
// and fill in the two values below. "key" is the credential's apiKey, which is made to be public.
// Never put the account's Secret Key here.
const RELAY = {
  app: "", // the name in front of .metered.live
  key: "", // the credential's apiKey
};
