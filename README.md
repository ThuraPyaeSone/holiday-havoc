# Holiday Havoc

An online browser game for 2 to 4 friends, made for fun.

One player creates a room and taps **Invite friends** to send the link, or lets friends scan the QR code. Friends open it, tap **Join the game** and play. They can also type the 5-character code. The room stays open as long as its host keeps the game open.


## Bolt, the guide

New players get a small flying robot that explains the game in a speech bubble. It keeps up with you and never stops you from walking. The cross sends it away; the **Guide** switch on the map calls it back. Its words are in `guide.js`.

## Havoc Rounds

Press the crown button (or H) to start three quick party games around the fountain, picked from five: **Paint Party** (run to paint the ground in your colour), **Wobbly Floor** (it breaks under your feet), **Pudding Storm** (watch the shadows), **Chick Chase** (catch the runaways, a golden one counts five) and **Star Circle** (stay in it and push the others out). Friends get an invitation they can accept or ignore, and can also join before the next round or leave at any time. Computer players fill empty places, so it works alone too. The switch on the start card turns them off, and you start with 1 to 4 people. Whoever starts decides, and the game remembers it. The champion gets 6,000 coins, more with friends, and wears a crown in town. The rules and prizes are in `rounds.js`.

## The zoo

Follow the road west out of town, use the zoo sign, or pick the zoo on the map button. Six animals live there: a giraffe, an elephant, a lion, a capybara, a penguin and a red panda.

- **Feed:** take a free basket from the food cart and find out who likes what. The right food earns hearts and coins, the wrong food gets a funny face.
- **Pet:** every animal reacts in its own way. The elephant sprays water, the penguin slides, the capybara falls asleep.
- **Ride:** five hearts and you can ride an animal around the zoo. A friend can sit behind you on the elephant.
- **Photos:** the camera button counts down from three. Everyone who stays close is in the picture and gets a copy in their zoo book, where it can be opened, saved or shared.
- **Babies:** an animal with ten hearts has a baby that follows it around.
- **Surprises:** a golden animal visits now and then, and sometimes an animal gets out. Helping to catch it is up to you: everyone who helps gets coins, and nobody has to.

Hearts and photos are kept on your own device. The numbers and rules are in `zoo.js`, the drawings in `art/draw_zoo.py`.

## Fruits and the backpack

Bushes in town, at the lake and in the zoo grow fruits, and new ones ripen every few minutes. Friends see the same fruits, but everyone picks their own. They go into the backpack (the bag button or I), up to five of each:

| Fruit | Power |
| --- | --- |
| Zoom berry | Run 40% faster for 20 seconds |
| Heart apple | Heal 60 health |
| Hot pepper | Hit 50% harder for 15 seconds |
| Tough nut | Take half the damage for 15 seconds |
| Lucky lemon | Double coins for 40 seconds |
| Giant peach | Be huge for 20 seconds and don't get pushed |

Fruits don't work in Havoc Rounds or in the Competitive, Last one standing and 1v1 battles. The rules are in `fruits.js`.

## The Moon base and the rocket

Take the launch pad in town or the map button to the Moon base. It is there in every theme. Step up to the rocket and press Board. Up to four friends share one rocket: friends get an invitation they can accept or ignore, and can still join in mid-flight. The first seat flies and the others shoot; the swap button moves everyone one seat. Alone, you do both.

1. **Space:** find 3 time crystals at the planets, dodge or shoot asteroids, and beat the nine kinds of aliens. Bubbles hold eight power-ups, and knocking out aliens in a row raises your combo.
2. **The alien queen:** beat her together to open the time portal. The trip through time is a coin run.
3. **The time of the dinosaurs:** shoot 6 of the 8 dinosaurs with the scanner to see their name and a true fact. Watch out for volcano rocks, flying reptiles and T. rex.
4. **Home:** a last coin run, coins and gems for everyone, and the dinosaurs you saw go into the book at the dinosaur sign.

The rocket never explodes for good: when it is damaged it is repaired in 3 seconds and you fly on. If a friend drops out, the others carry on. The rules are in `FLIGHT` in `space.js`.

On a PC: WASD to fly, J (or click) to shoot, E for the big shot, Space for a boost, Q to swap seats. On a phone: drag to fly or to aim, and use the round buttons.

## Wings, flying and light rings

Gems come from rocket flights and now and then from the dragon wheel, about enough for the first wings after one flight. The wing shop is in the shop. Wings glow, blink and leave sparks, a turning star circle lights up under you, and every pair you own adds one more floating ring. Press the wing button (or U) outdoors to fly over water, trees and roofs. The prices are in `WINGS` in `space.js`.

## The deep sea

Step up to the yellow submarine at the lake pier, or pick the deep sea on the map button. You look out through the window while the submarine glides forward. Up to four friends share it: the captain steers and everyone throws nets.

- Tap an animal, or hold the net button (J), to throw. You aim yourself, and lead the fast ones a little. The number next to the net above an animal is how many nets it still needs, from 1 for a shrimp to 14 for the blue whale. The giant net (E) catches everything close together.
- Four parts: the coral reef, the open blue, the deep trench, and a blue whale at the end. There are 16 kinds of animals, all with a true fact in the sea book, and all are let go again.
- Sharks and anglerfish bite the window and mines crack it. Squids spray ink. Broken glass is replaced in 3 seconds and you go on.
- The animals react to you: some flee, some hide, some come to look, and sharks bite. The shoe button (or Shift) is a boost, and a full bar starts a net frenzy.
- Pearls come from here, and now and then from the dragon wheel. They buy sea outfits and hats that shine and blink. The prices are in `SEAWEAR` and the rules in `DIVE` and `SEA`, all in `dive.js`. The drawings are in `art/draw_sea.py`.

## Treasure chests

Two chests at a time land in town, at the lake, in the zoo and on the Moon. A light beam and an arrow at the edge of the screen show where. They move to a new place every four minutes, and everyone opens their own, so there is no race. There are four kinds:

- **Wooden chests:** coins, and a crazy weapon, fruit, a potion, a super fizz (every fruit power at once) or a jackpot
- **Golden chests:** a lot of coins, a potion and one or two crazy weapons, and sometimes a pet
- **Fruit crates:** three kinds of fruit
- **Mystery boxes:** they run away twice before you can open them. Inside is a big surprise, or a clown

Crazy weapons go into the backpack and work for 45 seconds once you take them out:

- **Duck cannon:** exploding rubber ducks
- **Thunder trumpet:** a wall of sound that blows everyone away
- **Beehive blaster:** three bees that chase
- **Mega fish:** a huge splashing slap
- **Rainbow ray:** fast, far, and through everyone
- **Pizza boomerang:** hits going out and coming back
- **Bubble blower:** five big bubbles at once
- **Cactus popper:** spikes in every direction
- **Mega magnet:** pulls everyone to you
- **Popcorn blaster:** very fast, very messy

They work against monsters and in the Casual, 2v2 and Boss battles, but not in the zoo, Havoc Rounds, or the Competitive, Last one standing and 1v1 battles. The rules are in `chests.js`, their strength is in `BATTLE.CRAZY` in `battle.js`.

## The dragon wheel and the dragon world

The big wheel in town costs 100 coins a spin. The sky dragon and the star whale have a 1% chance each on every spin, and the dragon is sure to come by the 100th; the other prizes and their chances are in the wheel's own window. Coins in the game are only earned by playing and can't be bought with real money. With the dragon you can fly to the dragon world and build there with coins: a nursery, a star garden, rainbow falls, a hoard, a cloud bouncer and a storm tower. Ring the gong for treasure rain. The rules are in `wheel.js`, `dragon.js` and `isle.js`.

## Two jobs

Both are in the south of the town. A shift is 5 minutes, you are paid at once and can stop whenever you like. Friends at the same job see each other's earnings.

- **The Happy Ladle:** cook burgers, fries, drinks and ice cream and serve the guests before they lose patience. Guests with a crown pay three times as much.
- **Chip workshop:** tap a chip until its inside matches its outside. Finished chips that touch pay more, and hot chips pay extra if you are quick.
- Both jobs have power-ups (robot helper, double pay, turbo kitchen, rainbow paint, laser cross and more) and ranks: the more you work, the better you are paid.

The pay is in `WORK` in `work.js`.

## The shopping district

Three maps next to each other, all in `street.js` and `fair.js`:

- **Shopping street:** sunglasses, clothes, unusual pets and cars.
- **Food street:** twelve meals that do something for a few minutes: speed, strength, double coins or experience, freezing hits, healing hits, faster dashes, more crystals and more. Different meals work at the same time. The special dishes do nothing in the arena and in Havoc Rounds.
- **Fun fair:** five rides in first person. Boo Manor, Zombie land, the Comet coaster (one lap to the finish line), the Tin duck gallery and the Sky wheel (find the red rocket, the green dinosaur and more; an arrow shows the way). On a phone the left thumb walks and the right thumb looks. In Boo Manor hold the lamp button for the beam and tap the star for a flash; on a PC use the mouse, Shift to run and F to flash.

**Zombie land** has eight waves of sleepy zombies, bats, spiders and pumpkins, with a boss in waves 4 and 8, barrels that go boom, and combos. **Boo Manor** has six lanterns, a hidden key, a treasure chest and Grandpa Grumblesheet. In both you choose one of three presents on the way. With friends in the room, **With friends** opens the game for up to four: the others get a Join button, everybody earns the coins, and a friend who is down gets up again when you stand next to them.

## The crystal mine

Dig up six colours of crystals, and sometimes a prism. They grow back. The crystal shop swaps them for blinking weapons, jewellery and angel bands. The weapons hit 40% to 100% harder than the others, except in the arena.

## Sunny farm

Take the truck in the south-west of the town. Every player has a farm of their own; friends can visit the map, but see their own animals there.

- Buy a field at its sign, from 1,500 coins. Each holds 10 animals, and you can pay for more room, up to 25.
- Eggs want warmth and animals want food. On every map a round **Hungry** button shows how many are waiting, and takes you to them. When they are grown, sell them alive or as meat; the meat price at the market changes every day. Two grown animals of a kind have babies.
- **Biscuit** (1,500 coins) feeds everyone. **Bramble** (5,000 coins) does everything, sells alive or as meat, whichever pays more that day, and hands you 60% of the profit, also while you are away: up to 4 hours, at a quarter of the speed. **Clover the goat** (1,200 coins) is a farming pet and feeds the hungry ones while you play.

The prices are at the top of `farm.js`.

## Crop fields and hunting woods

East of the farm.

- **Crops**: buy a field at its sign, plant wheat, carrots, tomatoes, corn, berries or pumpkins, water them and harvest. About one plant in twelve turns **golden** and sells for eight times as much. An extra row makes a field bigger.
- **Helpers**: Splash waters everything, Digby does all the work for half the price. Ella the elephant waters and Buzz the bee makes plants grow faster and turn golden more often.
- **Hunting**: shoot wild animals and sell them at the ranger's lodge, who also lends you a bow. They run when you come close, and earlier when you sprint. Boars and bears fight back. The golden stag is rare.

The numbers are at the top of `crops.js` and in `mobs.js`.

## Golden avenue and the nightclub

East of the lucky square.

- **Public and private bank**: savings earn interest every game day (4 minutes), 2% and 3%, on up to 100,000 and over 1 million coins. While the game is closed they earn half of that, for up to 24 hours. You can also borrow coins. The private bank opens at level 5 and has bigger numbers. A loan that is not paid back in 20 game days is taken from your savings and coins.
- **Pawn shop**: 85% of the price for something you own. Buy it back whenever you like for a little more.
- **Townspeople**: 18 animals live on the maps. They shop, fish, paint, read, water flowers, feed birds, play the guitar and chat. Talk to them: the first chat of a day brings a present, and it grows with your friendship.
- **Nightclub**: ten songs of our own, each in another mood: heavy bass, reggaeton, lo-fi, 8-bit, drum and bass, afro house, 1950s soul, slow funk and more. The DJ booth has a bar to jump to any place in the song, volume, bass, treble, speed, eight effects, twelve sound pads and the drop. Press Surprise for a random remix, or let DJ Wobble freestyle. Everybody in the club hears the change. Press Dance for eleven crazy dances such as the backflip, the worm and the moonwalk; on a big drop all the guests dance together. The bar also sells party clothes. Olive at the bar has stories. After the third drink everything is blurred for 30 seconds; water helps. DJ Wobble mixes like a real DJ: he changes songs at the end of a phrase, swaps the bass, picks songs that fit in key and mood, and watches the dance floor.

The numbers are at the top of `bank.js` and `club.js`.

## Skyline and Coral Bay

- **Skyline**: buy a lot, build floor by floor, collect the rent or sell the building when prices are high. You need 100,000 coins to begin. The Beaver Brothers at the building office (25,000) collect the rent and fix everything.
- **Investment park**: behind the apartments. Smiley windmills and a rainbow well pay every minute, Popcorn Pictures makes films, and shows funny shorts on the whole screen, and Comet Cargo sends out rockets. Its robo pup pilot unloads them and sends the same cargo again, also while you are away. Films and rockets can also lose money.
- **Coral Bay**: four villas from 250,000 to 2,500,000 coins, each with a view of the sea, a record player and chill music that the browser plays itself. Move the furniture, buy more, and pick the colours of curtains, wallpaper and floor.
- **Mansion parties**: the balloon button invites townspeople, and friends in the room can come too. Guests wish for a dance, a drink, a snack, a photo or another song, and leave presents when they get it. During a party the paw button starts a **pet show**: do the tricks in time, then everybody votes for the cutest pet.
- **Yachts** (on the beach): sail with up to three friends, throw nets at the fish you see, and dig for treasure on six islands.
- **Friend goals** (the board in town and on the beach): three goals a week for everybody together, with one big prize.
- **Hangar**: helicopters and planes that really fly.

The numbers are at the top of `estate.js`, `park.js` and `villa.js`.

- **Own Villa** (next to Coral Bay): buy gold bars with coins (1,000 coins each) and build a golden villa, vault, tree, statue, fountain, show, pool and lions. The bigger the villa, the more coins you earn everywhere.
- **Research park** (below Skyline): invest in AI, medicine, cancer research, biomutations, clean energy, robots, space or the weather. Each project has three steps. Sell after any step or go on, but a step can fail. Up to three teams with five assistants do it for you, also while you are away: they work out which lab pays best right now, and after every step whether to sell or go on. The lab with the flame pays 1.4 times as much, and finished projects give ideas for the idea tree, which makes research faster, safer and more golden.
- **Factory park** (below the Research park): build six factories and hire the townspeople. Each of them has a favourite factory and a gift, and friends work faster. Sell the crates (the price changes every day), fill big orders for the truck, or make lab kits: every research step uses one, which makes it safer and makes golden results more likely, for you and for Dr. Thimble. Pizza keeps everybody happy, and Penelope the manager can run it all, also while you are away.
- **Giving garden** (next to the Research park): donate coins for prestige points, and swap the points for titles that shine under your name. The prestige button shows when you have a million coins or more.
- **Dragon valley** (walk right from the Dragon world): hatch eggs, feed the babies, and let two grown dragons meet to mix 14 kinds. Build six houses for them. They find coins, you can name them, and one can fly along with you.
- **Money book**: tap your coins to see what you earned and what you spent, for today, 7 days or all time.

The numbers are at the top of `gold.js`, `labs.js`, `factory.js`, `folk.js`, `charity.js` and `brood.js`.

## Cat cafe

Go in through the cat house in town, or tap it on the map. Seven cats walk, climb and nap there, the same way for everyone in the room.

- **Pat** a cat or give it a **treat** to fill its five hearts. Every full heart is a coin gift, and a best friend can be adopted for half the price.
- The feather toy in the yarn basket calls them all over, and the counter sells drinks and cakes that give you a power for a while.
- Happy cats fill the tip jar while you play, also on other maps, up to 4,000 coins.
- The doors in the back lead to the homes of Miso and Comet.

The numbers are in `CAFE` at the top of `cafe.js`, the drawings in `art/draw_cafe.py`.

## Lucky square

East of the fun fair. Three ways to bet game coins (there is no real money anywhere in this game):

- **Horse races**: a race about every 75 seconds, the same for everybody. Eight horses with their own style and special move, odds from their chances, and surprises on the way. Bet on the winner or on the top two. Everywhere you bet, give or donate, you can type your own amount: 25,000, 25k and 2.5m all work.
- **Lucky Paw casino** (its house is in town): slots, roulette, blackjack and a ball drop. Its numbers are at the top of `casino.js`. At the friends' table you play Colour Clash, Four in a row, Pairs and Hidden ducks against friends or a robot.
- **Stock exchange**: seven invented companies and NVIDIA. Prices jump about all the time, and the news moves them more. **All news** shows the last stories and what the price really did after each one. All prices and news are made up, also those of NVIDIA. Only some shares are for sale each minute, and a big order moves your price.

The numbers are at the top of `bets.js`.

## Fort Paw: army, islands and mines

East of the town on the world map. Open the four houses, train soldiers, bubble gunners, rocket launchers, warplanes and ships, level them up, and hire captains with a spell each.

- **Sail**: you stand in the control room of the flagship. Steer with A and D or the wheel, tap or J to shoot, Shift for a boost. The five big buttons (keys 1 to 5) work too: horn scares pirates away, sonar marks what is in front, wipers clean the glass, lights, and a flare that stops cannonballs.
- **Invade**: ten islands, each with its own animals or fairy folk, a chief with a spell, and three levels. Send your troops with the buttons or let them go by themselves. The bar shows your power and theirs.
- **Gifts**: every island you win makes you or your army better for ever.
- **Mines**: islanders dig coins and crown crystals for you, also while you are away for up to three hours. A party keeps them happy. Sometimes an island rebels: win it back for more than before. A few are led by a shiny hero, whom only a huge army, an invincible potion or the one-hit gun can beat.
- **Crystal shop** in the trophy hall: titles, shiny swords and staffs, vehicles and pets.

The numbers are at the top of `army.js`, `siege.js` and `voyage.js`.

## Levels, battle pets and season bosses

Tap the round **Boss** button to call the boss. Tap the level badge for your level, or hit the boss gong in town or at the lake.

- **Levels**: monsters, mini games, jobs and rides give experience, and books give it for coins. Every level adds 10% damage, up to level 100.
- **Battle pets**: from 400 coins, with a shiny cat that shoots from far away and a shiny dog with a laser sword. They run at monsters and bosses by themselves, and grow with your level. The **sky dragon** from the dragon wheel comes along too: it breathes fire over everything around its target.
- **Aura pets**: the large animals from the shopping street, each with its own light. All pets can fight as battle pets.
- **Red Thunder** (the stand in town, 1,000,000 coins): one shot knocks out everything around it, even a boss, but not in ranked fights. Change its look under Gun skins in the backpack: candy cane, lantern, baguette, fizzy cola, banana, rubber chicken or plunger.
- **Season boss**: switch it on, and Croakbloom, Solmane, Gourdjaw, Glacierhorn or Rottmaw comes to the town, and then to the lake. The red marks show where it will hit. If you are knocked out, you are back after 4 seconds. Everybody who did damage gets coins, gems and experience, more for more damage, and maybe boss gear.
- **Danger level** (skull button in town, at the lake and in the woods): from 1 to 10. Monsters and the boss get stronger and pay much more, and big ones with a crown drop gems. Your own level opens the next step, and everybody in the room shares the setting.
- **Forge** (Lv badge or backpack, then Refine): spend coins to make your weapon, outfit and battle pet stronger, up to +10. A try can fail from +5 on, and then the next one is luckier.
- **Boss gear**: one outfit and one weapon for each season. What they do lasts as long as you wear them.

None of this counts in the arena: there everybody hits equally hard. The numbers are at the top of `boss.js`.

## Files

- `index.html`, `style.css`: the page
- `net.js`: online rooms and messages
- `lobby.js`: the start screen, theme, hero, name and outfit choice
- `game.js`: walking, homes, furniture and drawing
- `slider.js`: the picture sliders
- `arcade.js`: the four mini games
- `battle.js`: attacks, skills, their light effects, and training bots
- `shorts.js`: the five funny shorts, shot by shot; `shorts-data.js` is made by `art/draw_shorts.py`
- `stories.js`: the player for the shorts on the TV and in the cinema, and the popcorn
- `sounds.js`: the fight sounds, made in the browser without sound files
- `balance.html`: makes bots fight each other to check that the heroes are equally strong
- `fishing.js`: casting, bites, reeling, the fish list and contest types
- `shop.js`: pets, vehicles, emotes, and what everything pays
- `mobs.js`: the monsters and the invincible potion
- `sky.js`: day, night and weather
- `zoo.js`: the zoo animals, hearts, babies and escapes
- `fruits.js`: the fruit bushes, the backpack and what each fruit does
- `chests.js`: treasure chests, what is inside, and the crazy weapons you own
- `space.js`: the rocket flight, the aliens and the dinosaurs
- `dive.js`: the submarine, the sea animals and the sea outfits
- `seasons.js`: the calendar and the five seasons
- `wheel.js`, `dragon.js`: the dragon wheel, the dragon and its world
- `save.js`: taking your things to another device
- `work.js`: the diner and the chip workshop
- `street.js`: the shops, the meals, the crystals and the crystal shop
- `fair.js`: the five rides, and Zombie land and Boo Manor with friends
- `guide.js`: Bolt, the guide
- `minimap.js`: the small map in the corner, with your friends on it (N hides it)
- `crew.js`: the pets and workers who raise what you earn on the fields, the farm and the skyline
- `estate.js`, `park.js`, `villa.js`, `chill.js`: the apartments, the investment park, the villas and the chill music
- `isle.js`: the buildings in the dragon world
- `gold.js`, `labs.js`, `charity.js`: Own Villa, the research park, and the Giving garden with prestige and titles
- `brood.js`: Dragon valley
- `cafe.js`: the Cat cafe
- `ledger.js`: the income and spending statement
- `refine.js`: the forge
- `farm.js`: land, animals and helpers
- `crops.js`, `hunt.js`: the crop fields and the hunting woods
- `manor.js`, `party.js`, `petshow.js`, `yacht.js`, `goals.js`: decorating mansions, parties, pet shows, sailing, and the goals of the week
- `seaview.js`: the sea through your own eyes, from a mansion sofa or a beach lounger
- `bank.js`: the two banks and the pawn shop
- `folk.js`: the townspeople, what they do and how they find their way. Everything follows the clock, so friends see the same people
- `factory.js`: the factories, the workers and the lab kits; the pictures are made by `art/draw_folk.py`
- `club.js`: the nightclub, the DJ booth and the bar; the songs are made by `art/make_tracks.py`
- `duels.js`: the games at the friends' table
- `army.js`, `siege.js`, `voyage.js`: Fort Paw, the rules of a battle, and the trip with everything you see
- `bridge.js`, `fight.js`: how the control room and the fighters are drawn; `art/draw_army.py` and `art/draw_icons.py` make the pictures
- `weather.js`: weather events and what they do
- `casino.js`: the four casino games
- `amount.js`: the box for your own amount
- `aura.js`, `perks.js`: the lights around the large pets, and what outfits do for ever
- `rounds.js`: Havoc Rounds
- `daily.js`: the daily gift
- `bets.js`: horse races and the stock exchange
- `boss.js`: levels, battle pets, season bosses and their gear
- `decor.js`: the rules for moving furniture
- `atlas.js`: the world map on the map button
- `trade.js`: gifts and trades between friends
- `world.js`: the map layout, made by `art/draw_world.py`
- `art/`: pictures and the Python scripts that draw them. `art/draw_world.py lunar` redraws one theme, and `art/draw_lunar.py` holds the Chinese New Year drawings. `art/draw_space.py` draws the Moon base, the rocket, the aliens and the dinosaurs. `draw_street.py`, `draw_work.py`, `draw_farm.py`, `draw_lucky.py`, `draw_boss.py`, `draw_more.py`, `draw_dragon.py` and `draw_side.py` in the same folder draw the shops and rides, the two jobs, the farm, the dragon and the riders seen from the side. `art/draw_ui.py` makes the logo, pixel font, icons and frames in `art/ui/`

## Playing

Pick the map theme (normal, Christmas or Chinese New Year) on the first screen; the host's choice counts for everyone. At Chinese New Year the trees are in blossom, lanterns hang everywhere and fireworks go off at night. Ring the gong at the golden goat for more fireworks, and for a red envelope with 88 coins once a day. Then pick a hero, name it and dress it. Every hero has a home with five rooms, each its own full-screen map: living room, kitchen, game room, bedroom and bathroom. You can walk into your friends' homes too. The wardrobe in the bedroom and the Outfit button both change clothes, hats, hair, hair colour and weapon.

Furniture does things: sit on the sofa and change TV channel, tap the TV to watch a funny short, cook at the stove or oven and eat it before it burns, take a bath, sleep, and more. The arcade machine in the game room has four mini games: Snack Drop, Block Party, Sock Sort and Garden Dash.

**Funny shorts:** tap the TV, or use it from close by, and say Yes. There are five pixel cartoons of under a minute: a yeti who starts a vlog, the cat diving finals, a farm fashion week, the luckiest sock in space and a film trailer about toast. Tap the picture to pause, use the arrows for the next shot, and eat popcorn (the button or P). Leave is at the top left. The shots and words are in `shorts.js`, the actors are drawn by `art/draw_shorts.py`.

## Coins, pets and vehicles

You start with 100 coins and earn more from monsters, fish, fights, contests, mini games and a daily gift that grows for seven days in a row. Spend them in the shop: the coin button, C, or the shop in town.

- **Pets** follow you, ride along, and cheer when you catch something. Stand next to yours to pat it.
- **Foxes:** the arctic fox is white in winter and spring and brown in summer and autumn. The nine-tailed foxes come in three colours and carry their own fox fire.
- **Vehicles** work in town and at the lake. The shop has a teacup, a coffee cup, a cupcake, a bathtub, a ramen bowl, a pumpkin, a sushi roll, a Christmas tree, a lantern, a toilet and a disco ball, each with its own driving tune and horn. The magic carpet flies, and the unicorn leaves a rainbow. The car button or R gets you in and out, Q honks.
- **Invincible potion**: for 20 seconds nothing hurts you and one hit knocks out anyone, in the arena, in town or at the lake. That goes for the season boss and King Pinch too, but King Pinch then pays much less. Monsters also come faster while it works. Drink it with the potion button or P.

**Gifts and trades:** with friends in the room, the pink **Gift** button sends them coins, gems or pearls. Fill in what you want back and it becomes a trade that they can accept or refuse. If they say no, leave or don't answer, you get everything back.

**Outfits for pearls, gems and crystals** also give you something for ever, even when you don't wear them: more coins, experience, damage, speed and so on.

Prices and pay are at the top of `shop.js` and `mobs.js`, so they are easy to change. Everything you own is saved in your own browser by itself. **Save or load** on the hero screen puts it in a file or a code, to take it to another phone or PC.

## Monsters

They appear at random in town and at the lake. They never start a fight, but they hit back. Only the zombies of the apocalypse come after you, and they pay much better. Everyone who helps beat one gets the full reward, and some drop a potion. Boo Lanterns only come at night, Frostlings only at Christmas, Little Nians only at Chinese New Year, and the rare Golden Goo runs away but pays best. If you run out of health you rest for 3 seconds and lose nothing.

Without the potion, friends can't hurt each other outside the arena. Homes are always safe.

## The clock, seasons and weather

The clock at the top right shows the season, the day and the time. A game day lasts 4 minutes and a season four days, the same for everyone. After winter comes the apocalypse: a red world full of zombies. Trees, ground, weather and fish change with the season. It sometimes rains, or snows in winter and at Christmas. The smiley button or T sends an emote or a short message. The round speaker button sets the music volume; other sounds stay as they are.

**Weather events** change every 160 seconds, and each season has its own: rain, thunderstorm, hail, snow, snowstorm, drought, big wind, fog, rainbow, northern lights, falling stars and warm ash. Every one of them only helps: crops grow faster, sell for more or turn golden more often, animals grow faster or sell for more, and apartments pay more or are built faster. Your own home keeps a small gift for you once in every weather. The picture beside the date shows the weather; tap it to see what it does and what comes next. The numbers are at the top of `weather.js`.

## Decorating

In your own home, press the hammer or B. Drag furniture to move it, or tap it and use the arrow keys. The plus adds a piece, the box puts one in storage. Friends see your home the way you left it.

## Battle arena

Walk through the arch in the south of the town, or press Battle arena before you go in. The first player to enter picks the mode, and everyone who walks in after joins that match. With nobody else there you fight training bots.

- **Casual**: no end, and you come back after 3 seconds.
- **Competitive**: most knockouts in 2:30 wins, or the first to 10.
- **Last one standing**: no coming back until the next round.
- **1v1**: win 2 rounds to win the duel. Others watch, and the winner stays on.
- **2v2 teams**: the first team to 10 knockouts wins. Training bots fill empty places, and pairs change every round with 3 or 4 players.
- **Boss**: everyone together against King Pinch, who gets more health for every fighter. Run out of the red circles.

The arena pays: coins for every knockout, 200 to 500 coins and gems for a win, 20% more for every win in a row (up to five), something for taking part, and gifts along the prize road. The numbers are in `ARENA` at the top of `battle.js`.

Everyone has the same health and speed. Each hero has two skills with a cooldown:

| Hero | Skill 1 (6 s) | Skill 2 (14 s) |
| --- | --- | --- |
| Pip | Confetti rocket: bursts on impact | Party popper: a wide blast forward |
| Mochi | Dumpling toss: lands and slows | Steam cloud: moves with Mochi and hurts whoever stays close |
| Boulder | Lid charge: rams through | Belly flop: jumps and hits all around |
| Tock | Gear return: hits going out and coming back | Slow time: slows, then bursts |
| Miso | Yarn ball: rolls through everybody | Giant paw: a huge cat paw comes down |
| Comet | Carrot comet: falls from the sky | Moon hop: leaps up and lands with a ring of dust |

The weapon you carry decides your basic attack. Pick it in the wardrobe; the ones that shoot have a little target on them.

| Weapon | Basic attack |
| --- | --- |
| Brolly, staff, chopsticks, spear, ladle, rolling pin, bare hands | Melee: the hardest and fastest hits, but you have to be close |
| Confetti blaster | Short and wide, hard to miss |
| Gear thrower | Middle distance |
| Candy bow | The furthest and strongest shot, slow to reload |
| Berry slingshot | Many small, quick shots |
| Star wand | Slow stars that follow a little |

Shots can miss or hit a wall, and slow the shooter for a moment, so melee can catch up. In bot fights each of them wins about half the time against melee; `balance.html` checks this. Clothes, hats and hair are only for looks. Knockouts and trophies are saved in your own browser.

## Fishing lake

Walk east out of the town, through the lake door in your living room, or through the east gate of the arena. The lake has its own paths back to town, the arena and your home. The map button (or M) takes you to any of them from anywhere.

Stand by the water and hold F or the round button, then let go to cast. Press again when the float goes under, then hold and let go to keep the bar on the fish. The first six fish are gentle.

- Let go when the power bar is full for a perfect cast: a quicker bite.
- Cast into the bubbles for quick bites and rarer fish. They move every 45 seconds.
- Press quickly on a bite for a head start.
- Keep the bar on the fish the whole time for a perfect catch, which is always a big one.
- Hold the bar over a treasure chest to win pearls.
- Any fish can turn up golden.

There are 19 things to catch. Many come in certain seasons, and each season has one fish of its own. There is also one fish only at Christmas, one only at Chinese New Year, one only in the normal theme, one only at night and one only in rain or heavy snow. The fish book at the tackle stand shows your collection.

The trophy stand starts a contest for everyone at the lake: biggest fish, most points, or a race to 5 fish. With no friends there you compete with two training rivals. Rare fish are worth more points, golden fish count double, and a treasure chest adds 3. Beating friends earns a cup.

## Controls

On a PC: WASD or arrow keys to walk, hold Shift (or V) to sprint, Space to dash, J to attack any time, F or E to use things, I for the backpack, Q to wave or honk, M for the map, C shop, T emotes, R drive, B decorate, P potion, Esc for the menu. In the arena or near a monster: F or J to attack, E and R (or K and L) for skills. In the zoo: R rides, X takes a photo, Z opens the zoo book. On a phone: use the on-screen joystick, or drag anywhere to walk, and tap to use things. The arena has buttons for the attack and both skills. The shoe button dashes, and runs while you hold it. The joystick can be switched on or off before you go in. There is no running in the arena.

The game works upright and sideways. On Android, "Play sideways" on the hero screen keeps the picture sideways; on an iPhone, just turn the phone.

**On your home screen:** open the game in the phone's browser, tap Share (iPhone) or the menu (Android) and choose Add to Home Screen. On an iPhone that app keeps its own progress, so bring yours along with Save or load. The icon is drawn by `art/draw_icon.py`.

## How it connects

Browsers connect to each other with WebRTC, using [PeerJS](https://peerjs.com) and its free public server to find each other. No account or server of your own is needed. 

What every player needs:

1. The web address where the game is hosted. `localhost` only works on the PC that runs it.
2. A current version of Chrome, Edge, Safari or Firefox, on a phone or PC, with internet.
3. The 5-character room code, or the invite link.

A room holds 4 players including the host. The host must keep the game open on screen; if it closes, the room closes.

Players connect straight to each other when their networks allow it. Home Wi-Fi usually does; mobile data, school, office and hotel networks often don't, and then a relay server is needed. Distance doesn't matter. To turn the relay on, make a free [Metered](https://dashboard.metered.ca/signup) account, add a TURN credential, and put its username and password in `relay.js`. Every player's browser needs those, so they are public; the account's Secret Key is not, so never put it there. Without a relay the game still works, but some players can't join: try Wi-Fi, or let someone else make the room.

## Credits

All songs, shorts and drawings in this game were made for it.