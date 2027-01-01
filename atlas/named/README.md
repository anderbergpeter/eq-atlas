# The named of Norrath

Facts and 3D models of the named monsters and people of Project 1999 (Classic, Kunark, Velious).
Open `atlas/named/` on any static server to look at them: pick a zone and a named, drag to turn.

Everything here is our own work. The bodies are sculpted by the code in `tools/`, the surfaces are worked out in the
shader and the movements are made up by us. Nothing is copied from the EverQuest client or from the wiki. From the
wiki we take facts only, each with a link.

| File | What it is |
| --- | --- |
| `named.json` | who, where, what they look like |
| `drops.json` | what all other monsters drop, for the search |
| `facts.json` | hit points, attacks, lore and loot of the named, and the numbers of every item |
| `vendors.json` | those who keep a shop: where they stand, how they look, what they always have for sale: 1303 of them in 77 zones |
| `goods.json` | the prices, and the numbers of the goods that are not in `facts.json`. Loaded when a shop is opened or searched, not before |
| `facts.js`, `facts.css` | show them in a card, with an item window like the one in the game under the mouse |
| `item-icons.js`, `item-icons.webp` | the pictures in the item window. They look like those of the game, but every one is sculpted and painted by `tools/icons.mjs`. Loaded by `facts.js` |
| `figures.js` | loads the models, dresses them, picks the level of detail, moves them |
| `ice.js` | the blocks of clear ice with somebody frozen in them, in Permafrost: the ice, the three in it and the walls one meets on foot. `atlas/tools/eq/open.mjs` leaves the zone's own blocks out |
| `idle.js` | the movements. The word before the dash in the name of a body tells how it moves: `dragon-green` moves as `dragon`, unless `idle` has a movement under the full name, as `sarnak-golem`. `KIN` says what each kin does when its temper shows |
| `wings.js` | how wings fold and open: worked out from the body itself, for those that stand on the ground |
| `models/` | the finished models, written by the sculptor |
| `tools/` | the sculptor and one file per body |
| `index.html`, `gallery.*` | the gallery |

## named.json

`{ "version": 1, "named": [ … ] }`, one entry per named:

```json
{
  "id": "king-tormax",
  "name": "King Tormax",
  "zone": "kael",
  "loc": [-1521, 1700, -199.9],
  "level": "70",
  "race": "Storm Giant",
  "class": "Warrior",
  "model": "stormgiant",
  "look": { "size": 3.4, "gear": ["sword"] },
  "source": "https://wiki.project1999.com/King_Tormax"
}
```

| Field | | Meaning |
| --- | --- | --- |
| `id` | required | lower case, unique, words joined with `-` |
| `name` | required | as the game writes it |
| `zone` | required | short name of the zone, as in `atlas/data/zones.json` |
| `source` | required | the page that the facts come from |
| `loc` | | `[first, second]` or `[first, second, height]`, in the order that `/loc` prints them. A list of such spots if there are several |
| `stand` | | `[first, second]` or `[first, second, height]`, for one that wanders: where the map puts it if `loc` is on a steep hill or in a wall, or if the wiki gives no `loc` at all. Also for one that comes at the very spot of another: then it stands beside it. It must be a place where it can walk in the game, and `note` says that it roams. `loc` stays as the wiki has it, unless it lies outside the zone. Give the height where there are floors above each other |
| `face` | | the way it looks, in radians: 0 is towards smaller first numbers of `/loc`, 1.57 towards smaller second ones, 3.14 and 4.71 the other way. For one before a throne, with its back to it; `stand` puts it in the middle of the throne then. Without it the map turns it to where there is most room to look at it from |
| `level` | | text, so that `"30-33"` works |
| `race`, `class` | | as on the wiki |
| `floor`, `where` | | in words, when there is no exact spot |
| `note` | | one short sentence of our own |
| `model` | | name of a body in `models/` |
| `look` | | what sets this one apart from the plain body, see below |

**Leave a field out if you do not know it.** Do not guess, and do not copy sentences from the wiki. An entry without
`loc` is fine. The heights are measured from the ground of the zone; the wiki does not give them.

`look` can hold:

- `size`: how many times larger than the body was sculpted
- `colors`: a colour per part, for example `{ "scale": "#2a2b1b", "wing": "#4a3324" }`. The parts are the `slots` in the body's file in `tools/bodies/`
- `stains`: patches of a second colour, `{ "wing": ["#160f08", 0.6] }`, from 0 to 1. A third value on a `wing`: `"stripes"` for tiger stripes, `"edge"` to fade into the colour towards the edge.
  On a dragon's `scale` it colours the neck, on `lava` the cracks in the crust
- `grain`: how fine the surface of a part is, `{ "skin": 0.75 }`. A higher number is finer.
  On `hair` it also sets the kind: up to about 2 long strands, as in hair and beards, above that short tufts of fur
- `kinds`: another stuff for a part, `{ "eye": "wet" }`. The stuffs are listed as `KIND` in `figures.js`; `jelly` is clear, and shows what is inside it; `ember` is glowing hide under a net of black; `flesh` is the skin of people, with fine pores; `spirit` is a body of light with streams of white, a little see-through, as the golems of the Sleeper's Tomb; `crystal` is clear ice with clouds in it, for bodies cut in flat sides whose `uv` runs from -1 to 1 over every side, as the spiders of Velketor's Labyrinth
- `gear`: loose parts to show, for example `["sword"]`. The `greatdragon` body has a choice of heads: `ringed` (the usual),
  `wide` (Lord Yelinak), `crown` (the red ones), `antler` (Lord Vyemm) and `hook` (Zlandicar). `dragon-green` has a `crest` of
  hair, `dragon-metal` a `beard` for the black ones. `sarnak` and `efreeti` have horns, clothes and weapons to choose from,
  `dwarf` an `axe`, a `pick`, a `shield`, a vest that is `plain` instead of red, `breast` and `plate` of steel over it, bare `arms`, and `bare` for no horned cap, alone or with a `hood`, a `coif` or a `helm`, `zombie` a `mace`, `ogre` the `skull` breastplate of the bouncers, `troll` one of `apron`, `leather`, `chain`, `plate` and `breast` (a breastplate over chain), with a `cap` and `horns` on it, `trollwoman` an `apron` or `leather`, and a red `gem` on the brow, `hillgiant` a `cap`
- `frost`: from 0 to 1, pale scales with coloured edges, as the ice dragons have
- `ghost`: `true` for a see-through one, or from 0 to 1 how much, `tone` for the colour of its glow

## facts.json

Loaded only when a card needs it. `facts` has one entry per named, under the same `id` as in `named.json`:

| Field | Meaning |
| --- | --- |
| `hp`, `ac`, `hits`, `respawn` | text, as on the wiki. "not certain" or "about" where the wiki is not sure |
| `does`, `casts`, `immune` | lists. `slowable`: `true` if the wiki says so |
| `lore` | a few sentences **in our own words**. Leave it out if the wiki has nothing to tell |
| `loot` | `{ "item": …, "rate": … }`. `rate` is the word that the wiki uses, a percentage where it says "always" but means less. What no longer drops says so ("No longer drops"), as the Manastone and the Mosscovered Twig. `gives`: what a quest gives for it |
| `also` | what drops without being one named thing, such as "Kunark spells of level 50 and up" |

An entry without `loot` and `also` shows "No loot is known". `loot.json` is for the search: every item that drops, and the ids of those who drop it. Write it anew when `loot` changes.

`drops.json` is the rest of the loot, for the search: what drops only from monsters that have no figure here. `who` is a list of `[name, zone, first, second]`, the last two the /loc on the wiki where it gives one that lies in the zone. An empty name means that the wiki only says the zone. A plain text instead of a list is the id of one of the named, for what only the page of the item tells. `drops` is `{ item: [places in who, …] }`. An item can be in both files: with those who have a figure in `loot.json`, and with the rest here. Whoever gets a figure becomes its id in `who`.

`items` has every item that is named in the loot: `lines` as they stand in the item window, `kind` for the sign beside
it, `page` if the wiki page has another name, and `pic` for the picture: the number that the game gives it. A new number needs an entry in
`tools/icons/things.mjs` (plain goods of the shops: `wares.mjs`; the rest of the loot and what the quests ask for: `trinkets.mjs` and `goods.mjs`); run `node atlas/named/tools/icons.mjs`, open `tools/icons/` on a static server, save the sheet as `item-icons.webp` and copy the numbers
in `tools/icons/order.json` to `ORDER` in `item-icons.js`. Until then the item gets the nearest one in `NEAR` there, or a picture of its sort.

To show it somewhere else:

```js
import { Facts } from './named/facts.js';
const F = new Facts(); await F.load();       // brings its own style sheet
card.innerHTML = '…' + F.html('lord-nagafen'); // '' if there is nothing on that id
F.wire(card);                                  // the item window. F.hide() when the card goes away
```

A click on an item opens the wiki in a new tab. On a touch screen the first tap opens the item window, which has the link.

## Nobody stands under the world

`node atlas/named/tools/stand.mjs http://127.0.0.1:<port>/atlas/` opens the atlas, puts every named and every shopkeeper where the atlas itself puts it, and measures the
ground, the floors and the roofs that are drawn there. Nothing is drawn meanwhile, so that
it takes about a minute for all 2,500, and it looks at every one of them each time. A figure is wrong when it

- has no ground under its feet, or stands on the land with the upper side of a floor over its head
- has the ground or a floor going through its body, or stands in a room that is full of earth
- is a shopkeeper that stands on a roof, a counter or a table, while the floor that the game's own list has it on is a few steps away: give it a `stand` there
- stands in a pit: lower than in the game, with the floors beside it up where they belong

Exit code 0 means that all stand right. With 1 somebody does not, with 2 somebody could not be seen: in both cases nothing is published. `PLACES=file` tries the places of a new
`data/named.json` first. `SINK=6` lowers everybody by six feet, as a test of the test: it then has to find nearly all of them. `tools/stand-seen.json` holds the few
that were looked at by eye and are right all the same; each is tied to its height, so it is asked about again as soon as it moves.

When everybody stands right it leaves a receipt, `tools/stand-passed.json`: a print of the land, the buildings, the places, the figures and the program it looked at.
`node atlas/named/tools/stand.mjs --check` tells in two seconds, without a browser, whether that receipt fits the files as they are now. Any change to them makes it void.
The order before publishing is: build, `named.mjs`, this test, `stamp.mjs`, commit the receipt along with the rest.

Who answers for what: whoever builds and publishes the world answers for nobody standing under it, in every version that goes out. Whoever makes the figures answers for
the right place and size in the lists, and for this test having been run before anything is handed over.

`swim` in an entry of `named.json` says how many units over the bottom a swimmer hangs. Its place in `data/named.json` is still that of the bottom. A long body needs it, or it goes through the walls of its pool.

## vendors.json and goods.json

An entry of `vendors` is like one of `named.json` (`id`, `name`, `zone`, `loc`, `face`, `level`, `race`, `model`, `look`), and has `class: "Merchant"`. It may have `where` (the
name of the shop on the wiki's map of the city), `note`, and `page`: the title of its page on the wiki, when that is not its name, or `""` when it has none. `stand` is where the figure
stands when that is not `loc`: a step aside from another one with the same loc, or out of a counter or a stair; the card still shows `loc`. `unbuilt: true` marks those whose room
is not in the atlas yet, or is full of earth there: they are in the list, but on no map and not in the test. Take the mark away when the room is there.

What is for sale is kept once and shared, since many shops sell the same: `goods` holds all names, `stocks` lists of numbers in `goods`, and `stock` of a vendor is the number of its
list. `F.vendors()` unfolds that: every entry gets `sells` (the names, the cheapest first), `where`, `source` and `shop: true`. A list holds what a shop never runs out of.

`goods.json` has `items`, the same as in `facts.json`, `prices` in copper (1 platinum = 1000), and `reckoned`: the goods for which the wiki has no price. For
those the price is the one of the open EQEmu database times 1.05, which is what the wiki has for 219 of 230 ordinary goods; the card says "about". A price is
the best that one gets, with high charisma and good faction. The recipe cards add up the same prices for what one try uses up (`_pay` in `js/crafts.js`). Without an entry in `prices` the card says that it is not known.

Something is on a list when two of these three agree: the page of the vendor on the P99 wiki, "sold by" on the page of the item, and the database. Places
and facings are those of the database, but for some twenty, who stand where the wiki has them. Left out are those that the database has and P99 has not, such as what came with later expansions.

```js
const F = new Facts(); await F.load();
const list = await F.vendors();              // fetched once; each gets shop: true
await F.goods();                             // fetched once; from now on F.items and F.prices know the goods
panel.innerHTML = '…' + F.shop(list[0]); F.wire(panel);
list.filter((e) => e.sells.includes('Backpack'));   // who sells it
```

### Where a loc is on the map

With `loc` `[a, b, h]` the place inside the zone is `x = -b`, `z = -a`, `y = h`. For the zones that the atlas marks
with `turn` the signs of x and z are the other way round.

Places come from the P99 wiki. Seventeen in the Plane of Mischief have no usable spot there; theirs come from the database of
[EQMacEmu](https://github.com/SecretsOTheP/EQMacEmu), a server of the same age.

### Adding a named

1. Add an entry to `named.json`. The facts alone are useful; `model` can come later.
2. If a body fits, name it in `model` and set the colours. The gallery lists every entry that has a finished model.
3. Send a pull request.

## Sizes

A spawn of the game has a size, and the client draws its figure at **size / 5** of the figure's own measure. Most figures are 6 to 7 feet at that
measure, so a man (size 6) is 8 feet high in the world of the game, a gnome (3) 4, an ogre (9) 11.5, a hill giant (24) 32, King Tormax (25) 33 and
Allizewsaur (35) about 70: the client draws a lizard man half as large again while it stands. The rule was found by others ([zonewright](https://github.com/rbraunm/zonewright)) and holds here: spawns stand
3.125 × size / 5 over their floor, and the rooms of the zones are just high enough for those who live in them.

The dragons of the old kind, the wurms and the shade of Jaled Dar have one size whatever their spawn says: 80 feet long and 36 high for the
dragons, which is also how high over the floor they are set.

`look.size` is how many times larger than its sculpted body one is shown. The sculpted bodies are not all equally high, so to set it:
the client figure's height × size / 5, divided by the height of our body (`height` in the head of the `.bin`). That height is taken with the tallest hat of the body: for one without it, take the top of `body` and the hair. For long and low beasts the length says
more than the height. Women are 7.3 where men are 8.0. Many beasts and monsters crouch in the game and stand upright here, or carry their tails high: put the two side by side in one scale and
set the size by how large the body is, not by the highest point. Kobolds, for instance, stand 8 % higher than the game's, and are then as large. The usual size of each race is in the [table of EQEmu](https://github.com/EQEmu/Server/blob/master/common/races.cpp); many of
the named are larger than their race. The sizes were checked against pictures with players beside them. Corrections are welcome.

## Bodies

`node atlas/named/tools/build.mjs [body …]` sculpts the bodies and writes `models/`. No packages are needed.
A body is a file in `tools/bodies/` that puts together soft shapes with `tools/sculpt.mjs`. `dragonkit.mjs` builds
every dragon, with or without wings, `headkit.mjs` holds the heads, one for each colour, `brutekit.mjs` the giants and `giantkit.mjs` plain people, men, women and dwarves. `wearkit.mjs` has clothes for them and `iksarkit.mjs` the head and scales of an iksar, `frogkit.mjs` frogloks, alive and dead, `furkit.mjs` fur, `dresskit.mjs` a chest of clothes with patterns for the peoples of the towns, `beastkit.mjs` four-legged beasts with paws and a coat, `folkkit.mjs` slender men and women with hair, breeches, shoes and clothes that follow the body (`over`), `wingkit.mjs` the wings of birds, bats and insects, so a new kin is mostly a list of
lengths and colours. In `giantkit.mjs` `slope` says how much the shoulders slope (0 for beasts with arms of their own) and `full` how broad a woman's ribs and shoulders are (less for fairies).
`stancekit.mjs` gives a body its stance: `pose` in the options of `giant`, `brute`, `man` or `lady` (`EASY`, `READY`, `GRACE`, `DRESS`, `ROBED`,
`BRUTE`, `CROUCH`, or your own) turns the bones when the model is built, with the feet kept on the ground. Sculpt the body upright; whatever it wears follows.
`parts.mjs` has three faces of people: `faceMan` (through `manFace` in `folkkit.mjs` for any body), `faceLady`, and `faceBrute` for orcs, goblins, ogres and
trolls. The colour of the eyes is the slot `iris` where a body has one. `person` has the gear `vest` and `beard`.

`teethkit.mjs` sets teeth all round a jaw: `teethRound` looks up the skin of the snout and roots each tooth in it, along the sides and round the tip. `horsekit.mjs` builds horses,
standing with a foreleg lifted or rearing (`rear`), with mane and tail blown by `wind`; `neck: false` leaves room for the man of a centaur.
`gripkit.mjs` makes a hand hold something: `hands` takes `hold`, a list of gear with the thickness of the handle and the way it
should point, closes the fingers round it and leaves the grip in `B.grip`; `sword` and `blade` are then built on that grip, never
on the wrist. A piece with the part `!sword` (or `!sword|spear`) is shown only when that gear is not in the look: that is the
empty hand. `carry` raises the arm as long as the thing is held.

| Body | For |
| --- | --- |
| `dragon` | Lord Nagafen and the other red ones: Talendor, Telkorenar, Lord Kreizenn, Nanzata; the other dragons of the Western Wastes use this body and the ones below |
| `dragon-ice`, `dragon-blue`, `dragon-green` | Lady Vox and Gorenaire; Druushk and Lady Nevederia; Wuoshi, Severilous and Hoshkar |
| `dragon-metal` | the black, the gold and the red ones: Silverwing, Xygoz, Lord Feshlak, Tukaarak the Warder |
| `dragon-crane` | Klandicar |
| `dragon-buffalo`, `dragon-stag` | Nexona and Lady Mirenilla; Phara Dar |
| `greatdragon` | the wiki's "Velious Dragons": Vulak`Aerr, Lord Yelinak, Sontalak and others |
| `trakanon` | Trakanon |
| `sleeper` | Kerafyrm, a body of light with a long neck, a beak and a golden crest; `stain` on stuff of the kind `energy` draws threads round a body and streaks on a wing |
| `seadragon` | Faydedar, Kelorek`Dar, Lord Koi`Doken |
| `wurm`, `wyvern`, `drake` | Dagarn the Destroyer, Mraaka and Blizzent; Ikatiar the Venom, Tsiraka and Yvolcarn; Eashen of the Sky (hangs in the air) and Azureake |
| `avatar`, `stormgiant` | The Avatar of War; King Tormax, Derakor the Vindicator and the storm giants of Kael Drakkel; `gear` sword |
| `hillgiant`, `sandgiant` | Timbur the Tiny, Gornit and the Nightfall Giant, `gear` beard, cap; Cazel with headcloth and sash |
| `frostgiant` | the frost giants of Kael Drakkel and the Great Divide; `gear` studs, sword, beard, moustache |
| `coldain` | the dwarves of the Icewell Keep; `gear` plate, helm, shield, or coat |
| `kodiak`, `yakman`, `shardwurm` | Icetooth and Grizznot, bears though the wiki calls them walrus men; Yaka Razorhoof; Shardtooth |
| `orc-rygorr` | the orcs of Ry`Gorr in the Eastern Wastes |
| `wolf`, `panther`, `tiger`, `leopard`, `mammoth`, `brontotherium`, `turtle` | Icehackle; Midnight; the tigers; the Prowler of the Jungle; Tantor; Strong Horn; Lodizal |
| `lion` | the young lion in the pen in South Qeynos; `mane` |
| `avatar` in stone | The Statue of Rallos Zek |
| `cazic`, `innoruuk`, `tunare` | the gods in their planes |
| `velketor`, `venril`, `dain`, `maestro`, `kedge` | Velketor the Sorcerer, Venril Sathir, Dain Frostreaver IV, the Maestro of Rancor, Phinigel Autropos |
| `golem`, `golemsteel` | Fright, Dread and the guardians of the Sleeper's Tomb; Terror; the Failed Experiment, `gear` breeches; the Master of Spite, `gear` sword; Kerdelb; The Head Usher |
| `treant`, `satyr`, `unicorn`, `totem`, `brownie` | Fayl Everstrong and the other treants, Prince Thirneg, Galiel Spirithoof, Undogo Digolo and Ordro of the Plane of Growth; Lithiniath |
| `icekobold`, `gargoyle` | the Icepaw kobolds and the gargoyles of Velketor's Labyrinth |
| `raptor`, `drixie`, `holgresh` | Rapticor, Lord Prismwing and Grand Vizier Poolakacha`tei of the Wakening Land |
| `halfling` | Bristlebane and the thieves of the Plane of Mischief; `gear` tunic, bowl (a shaggy mop), grin (the face of Bristlebane), shoes, or laced, vest, sash, gloves, hat, mask, short; the shopkeepers of Rivervale coat, waistcoat, bow, thin |
| `flower` | Posie the Librarian and the man eating plants of Kunark |
| `ratman` | the Chetari and the Paebala of the Dragon Necropolis; `gear` vest, hook |
| `ulthork`, `seahorse` | Ulth the Enraged and Fellspine of the Siren's Grotto |
| `armor`, `lycanthrope` | Narmak Berreka, a suit of plate with nobody in it (`crest`: banded with rust, a red crest on the helm, no shield, as the Armor of Zek), and Xalgoti of the Tower of Frozen Shadow |
| `werewolf` | Grimtooth, Garou and the werewolves of the Karanas, the Commonlands and Castle Mistmoore |
| `elemental` | Master Yael and Ixiblat Fer |
| `djarn` | Efreeti Lord Djarn and the reckless efreeti: they hang in the air inside their own model, so the map still puts y = 0 on the floor |
| `efreeti`, `djinn` | Noble Dojorn, the Overseer of Air, The Hand of Veeshan and Lord Doljonijiarnimorinar; the Sister of the Spire |
| `imp`, `gorgon`, `pegasus`, `spiroc`, `bixie`, `faydrake` | the masters of the islands in the Plane of Sky |
| `dracolich` | a dracoliche |
| `spectre` | the Lord of Loathing, `gear` scythe |
| `lich`, `xalgoz` | Drusella Sathir, whose bones hang loose in the air; Xalgoz |
| `leech`, `mosquito` | the leeches and the mosquitoes of the Swamp of No Hope |
| `cockatrice`, `raptor-kunark` | Stonebeak and Dragontail, Trakanasaurus Rex and Bloodeye of Trakanon's Teeth |
| `cyclops`, `hillgiant`, `forestgiant` | Mroon and Oculys Ogrefiend; Timbur the Tiny and Cazel; Gorgul Paclock. The first two share `hillkit.mjs` |
| `gorilla`, `yeti`, `bigfoot` | The Tangrin and, with raw patches (`rot`), Gullerback; Halara; Boogoog |
| `griffin`, `centaur`, `aviak`, `bear` | Callowwing, Kroldir Thunderhoof, Knari Morawk, Iceberg and Bristletoe |
| `fairy` | Mina Glimmerwing (with the gear `gown`) and Whimsy Larktwitter |
| `barbarian`, `person-ranger`, `gnome-mage` | Martar and Karg IceBear, Marik Clubthorn and Brother Qwinn; Holly Windstalker and Atwin Keladryn; Jennus Lyklobar; the barbarian's `gear` axes, vest, kilt, and for Hadden tartan, woad (the blue paint) and pole; the shopkeepers of Halas shirt, apron, tartan |
| `troll`, `mummy` | Zahal the Vile and every troll man: no neck, the head thrust forward, the belly the widest, `gear` sword or cleaver in the hand; Rahotep |
| `tad` | the froglok tads of the swamps: a flat head, two front legs and a finned tail |
| `sarnak-warrior` | the captains, foremen and masters of Chardok, The Kly; `gear` blade |
| `sarnak-golem` | Construct of Sathir and The Bridge Keeper |
| `hand-iksar` | Hangnail of Karnor's Castle: a hand taller than a man, with a ring and a spiked dome over the wrist |
| `mermaid`, `shark` | the kelpmaidens and the sharks of Kedge Keep; `gear` hammer: a hammerhead |
| `dervish`, `dervish-snow` | the whirling blades about a shield; the lump of ice with bones and sticks |
| `tentacle`, `wisp` | the tentacle terrors of Unrest; will-o'-the-wisps |
| `barracuda` | the corrupted barracuda of the Lake of Ill Omen |
| `piranha` | the piranhas and the minnows: in the game they are the same fish, in two sizes |
| `fish` | the royal fish of Lake Rathetear |
| `unseen` | the race of invisible men: the shadowed men, Ssynthi, the Shadowman Leader, a presence, Ytyrs the Reborn. As tall as a man, but only what they hold is drawn: `gear` book for the open book of the necromancers, without it there is nothing but the name |
| `bat` | the bats of the Greater Faydark: small, with furred bodies and wide wings |
| `undine` | the undine spirits of the Plane of Sky |
| `harpy` | the sprited harpies of the Plane of Sky; they hang in the air |
| `scorpikis` | Impaler Tzilug and Modani Qu`Loni of the Overthere |
| `skeleton-sarnak` | Xenevorash |
| `erudite` | the erudites and their ghosts in the Hole, Jelquar the Soulslayer; `gear` hood, skirt, sword, hair, or in place of the jacket coat (open at the neck, with a sash), scale (a long coat of scales), guard (tabard, mail and closed helmet of Erudin) |
| `panda`, `sabertooth`, `snake` | Giang Yin, Snowbeast and Slyder the Ancient of the Stonebrunt Mountains |
| `sarnak`, `dartain` | the royal house of Chardok; Dartain the Lost |
| `dwarf`, `gnome`, `ghoul`, `zombie`, `hand`, `beetle` | the named of the Estate of Unrest; `ghoul` with `gear` sword is the Lord of Ire |
| `froglok` | the frogloks of Guk and Kunark; `gear` mail, leather, sword, scimitar, spear |
| `froglok-ghoul` | the ghouls of Lower Guk, with the same `gear` |
| `minotaur`, `evileye`, `spider`, `croc` | the minotaur elder and patriarch, the evil eye, the giant heart spider and the ancient croc of Guk |
| `orc` | the orcs of Clan Crushbone |
| `gnoll` | the gnolls of Blackburrow and Splitpaw; `gear` scarf, plates |
| `lizardman` | the Tae Ew of Cazic-Thule; `gear` sword |
| `ogre` | every ogre man, built on the body of `troll` (`troll(name, { plain: true })`) with a trunk, a head and fists of its own; `gear` tunic (a shift with a red skull), hide (rolls of hide), mesh (dark rings, straps on arms and feet), plate (steel with a great skull), skull (the bouncers), none is the shirt and short breeches of the shops; horns, spear, sword |
| `ooze`, `devourer` | the living fluids and the toothed worms of the Howling Stones, and the devourers of the Swamp of No Hope |
| `gnome-tinker` | a gnome in working clothes; the plain `gnome` with `gear` `bald` is a man with a moustache, and he can have a tall `cap` or a `helm` of steel |
| `gnome-lady` | the women of Ak'Anon; `gear` vest, shirt, breeches, pouch, socks (at work), suit with bands (guildmistresses) or guards (Ami), robe; shoes, bob, fringe, elf |
| `kerran`, `kerraness`, `basilisk`, `rat` | the kerrans, Shazda Kaekwon, `gear` vest or mail in place of the loincloth; Petrifin of the Rathe Mountains; Flotsam and Jetsam of Dagnor's Cauldron |
| `armadillo`, `wasp` | Dunedigger of the Northern Desert of Ro; Crookstinger of the Lesser Faydark |
| `person-vampire`, `person-vampiress` | the vampires of Castle Mistmoore; `gear` coat or shirt, elf, fangs, sword |
| `person-knight`, `person-mage`, `person-lady` | people and elves in plate, in a buttoned robe, and in a gown, a red dress or mail; `gear` elf (pointed ears), sword, scythe, tabard, `helm` (with two horns), gown, `trim` (gilt edges on it), sleeves, hood, red, mail, dagger |
| `townsman` | the men who keep a shop, a man of 8.0 at `size` 1.24; `gear` tunic or shirt, apron (crest), vest, jerkin, scroll, cord, sash, cuffs, knee or long (breeches), shoes, boots, gaiters, straps, hair short, bowl or mane, `elf` ears, `bare` breast, beard, tache, goatee, patch, axe, bow, shield; on a shirt with long breeches: `studs` (rows of studs, a red laced strip and stripes, the leather of the dark elves), `yoke` (pale strips and a red piece, their chain), `star` (of a crusader) |
| `townswoman` | the women who keep a shop, 8.0 at `size` 1.29; `gear` blouse, bodice, skirt, apron, sash, buckle, drape, jacket, ends (of the sash), corset, collar, breeches, hair long or bob (fringe), diadem, choker, flute, `elf` ears, `gilt` (bands of gold on corset and breeches), `hose` |
| `shortman`, `shortwoman` | the same clothes on dwarves and coldain, 5.5 at `size` .93; the men have a `longbeard` too |
| `elf-man` | the men of Neriak (`shirt`, `bib`, `trousers`, `boots`; or `doublet`, `hose`, `tails`), of Felwithe (`coat`, `girdle`, `loincloth`, `sandals`; or `quilt`, `bracers`, `trousers`, `shoes`) and of Kelethin (`smock`, `armbands`; or `tunic`, `tree`, `stripes`, `hose`, and `sleeves` of another colour) |
| `elf-lady` | the women of Felwithe (`band`, `skirt`, `girdle`; or `coat`, `skirt`, `pendant`, `hems`, `headcloth`) and of Erudin (`halter`, `sleeves`, `gloves`, `rings`, `skirt`, `border`, `belt`, `circlet`) |
| `ranger-lady` | women in leather: wood elves (`halter`, `tights`; or `corset`, `sleeves`, `bracers`, `trousers`, `boots`), dark elves (`coat`, `gilt`, `slashed`), humans (`corset`, `gloves`, `trousers`, `wraps`, `shoes`), the women among the monks (`bandeau`) and `mail` |
| `barbarian-lady` | the women of Halas: `top`, `skirt`, `belt`, `shoes`; or `wrap`, `rings`, `tartan`, `boots`, `paint`; armed `leather` or `cuirass`, `greaves`, `edge`, `trews` |
| `dwarf-man`, `dwarf-lady` | Kaladim: `shirt`, `overall`, `plaid`, `stockings`, `shoes`, or `vest`, `wraps`, `belt`, `trousers`; she `shirt`, `smock`, `flaps`, `trousers`, `fur`, `boots`, or `vest`, `yoke`, `gloves`. Thurgadin: `tee`, `furvest`, `bandages`, `cuffs`, `tattoo`; she `tank`, `sleeves`, `belt`, `shorts`, `hose`, `necklace`, or `gown` and `hat` |
| `coldain-lady` | the women of Thurgadin who bear arms; `gear` plate, helm (with the hood) |
| `fighter` | men of the towns who go armed: `cuirass` and `banded`, or `hauberk` and `mailhose`, or `chain`, `trousers` and `greaves`; `belt`, `bracers`, `shoes`, `boots`; the monks: `gi` and `harness` |
| `guard` | the town watch: `qeynos`, `highpass` or `freeport`; `boots` (Qeynos and Highpass), `helm`, `sword`, `shield` |
| `ogress`, `trollwoman` | the women of Oggok and Grobb; `ogress` has `gear` tunic, hide, mesh, none is the dress of the shops; `trollwoman` is built on `troll` (`troll(name, { lady: true })`) and is bald as he is |
| `othmir` | the otters of Cobalt Scar in their white hooded coats; `hat`: a tall black hat and a chequered waistcoat instead, as Chief Kalan and his kin; `bare`: an otter without clothes |
| `bulthar`, `walrus` | the horned beasts of Cobalt Scar, and the walruses of the Eastern Wastes |
| `manticore`, `geonid` | the red faced lion with a scorpion's tail of the Eastern Wastes, and the people of rock and crystal in the Crystal Caverns and the Wakening Land |
| `drachnid`, `elephant`, `swordfish` | the drachnid spy of Firiona Vie, a grey green man grown out of a black spider with red bands, `gear` elf for the points of his ears; the elephants of the Karanas; the lancers of Kedge Keep |
| `goblin` | the goblins of Solusek's Eye; `gear` sword |
| `goblin-kunark` | the goblins of Droga and Nurga; `gear` shell (plates of ridged horn) or paint (a painted mask and cuffs) |
| `firegiant` | King Tranix and his court in Nagafen's Lair; `gear` skirt, sword |
| `kobold`, `spider-banded` | the kobolds and the spiders of Nagafen's Lair; `gear` bat, the ears and nose of the Cave Bat Lord |
| `spider-crystal` | the spiders of Velketor's Labyrinth, clear ice with clouds in it. Built of flat sheets, not of soft volumes |
| `myconid`, `cube`, `beetle-pox` | the myconid spore king, the crypt caretaker and the scarabs of Old Sebilis |
| `clockwork` | CWG Model EXG |
| `chokidai` | Deathfang of Chardok |
| `drolvarg` | the warlord and the captain of Karnor's Castle |
| `iksar`, `iksar-flayed`, `skeleton-iksar` | the sentry of Sathir, the ghosts of the City of Mist and, with `gear` plate, High Scale Kirn and Haggle Baron Dalnir, and with `vest` and `trousers` the shopkeepers of Cabilis; the undead jailer; the iksar skeletons of Karnor's Castle and Kurn's Tower, `gear` sword, mace |
| `iksar-cabilis` | the iksar of Cabilis and their kin, `gear` one whole dress: `troop` for troopers and crusaders, `scale` for warlords and hierophants, `scout`, `swift` for the monks, `robe` for the necromancers, `straps` with `slave` or `bandit`; and `sword` |
| `burynai` | Bargynn; `gear` cap, and without the shirt: `bare`, with `cords` the slaves of Nurga, with `armour` the miners |
| `scorpion`, `rhino`, `succulent` | the scorpions of the Field of Bone, the Kunark rhinoceros and the walking cacti of the Overthere |
| `skeleton`, `person` | the undead knight; the man that shows the size in the gallery |
| `skunk`, `scarecrow`, `sphinx`, `bunny`, `horse`, `chest`, `shrieker` | the inhabitants of the Plane of Mischief: Guard Roses, Keel, Ferjeneror, Stomples, a white stallion, the mimics, a puckish mushroom |
| `halfling-lady` | Peachy D`Vicci and the others; with `gear` blouse (blouse, bodice, skirt) or leather and cap (a jerkin and a pointed cap). A shift is always worn under it |
| `person-coat` | an elf in a long open coat: the two knights in the maze under the castle of Mischief |
| `erollisi`, `tribunal`, `solusek` | the gods as puppets on the stage of the Plane of Mischief |

Each model holds three levels of detail:

| Level | Triangles | Used when it stands this tall on the screen |
| --- | --- | --- |
| near | 10 000 – 45 000 | over 230 pixels |
| middle | 2 700 – 9 400 | over 70 pixels |
| far | 460 – 1 040 | over 7 pixels, below that it is not drawn |

Only those that are near **and** in view move. The rest stand still and cost next to nothing.

## Using the models on a page

`figures.js` borrows the light, haze and shadows of the atlas, so they are handed to it:

```js
import { U, mat, depthMat } from './js/gfx.js';
import { Named } from './named/figures.js';

const N = new Named({ U, mat, depthMat }, './named/');
scene.add(N.group);          // what is seen
shadowScene.add(N.shade);    // the same bodies, for the shadow map
const list = await N.load(); // the entries of named.json
const f = await N.spawn(list[0], new THREE.Vector3(x, y, z), yaw);

// every frame; seen(f) is optional and can say that a wall is in the way
N.update(camera, seconds, dt, innerHeight, seen);

const { eye, target } = N.front(f, camera.fov, camera.aspect); // a good place to look at it from, for a search
const hit = N.pick(ray, touch ? 14 : 4, wall); // which figure lies under the pointer: { f, e, d } or null; wall is how far off something else stops the ray

N.remove(f);
```

One unit is one foot and the feet stand at `y`.

## The original look: client.json and original.js

With the button on *Original* the people of a zone wear the bodies of the game itself. Those files are Daybreak's: they lie in `atlas/orig/people/`, which git ignores, and
never come into this repository. What is here is only how to read and draw them.

- `client.json` says who wears what: `"sylia-windlehands": ["ELF", 1, 0, 5, 5.0]` is body, dress, head, face and size. After that, for those who need it: what is in the right
  and in the left hand (the numbers of the client's `IT...` models), the dress of chest, arms, wrists, hands, legs and feet where they differ from each other, and the colours that
  the cloth is dyed in, seven times six hex digits (helmet, chest, arms, wrists, hands, legs, feet; `ffffff` is undyed). Dress 0 is plain clothes, 1 leather, 2 chain, 3 plate,
  10 to 16 robes, 17 to 23 the armour of Velious; for a monster it is the kind. `from` names the file of the client for a body that lies in several.
- `node atlas/tools/orig/people.mjs gfaydark` reads the bodies, their standing movement and their textures out of the client on this computer and writes them to `atlas/orig/people/`.
  Name every zone that is to be there, all in one call: bodies and textures are shared between zones. It tells who has no body in `client.json` yet.
  A zone may have its own pictures for a body (the fairy dragons of the Plane of Sky are pink); such a look has `@zone` in its name.
- `original.js` draws them. `figures.js` asks it first, and it gives nothing back for whoever keeps our own look. A body is drawn at size / 5, as ours are.
- `?orig` in the address of the gallery shows them there, and beside `?open` in the address of the atlas.

## The people of the quests

Everyone that a quest in `atlas/data/quests.json` sends the player to has a figure here, named or not. `node atlas/named/tools/missing.mjs` lists those who have none yet; run it when quests are added. The quest cards find a figure by its name and zone.
