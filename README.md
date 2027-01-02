# EQ Pilot

Map, GPS, gear and quests for Project 1999.

The whole world of EverQuest, as it is on Project 1999, as one 3D map in the browser. Zoom from space down to the
grass, walk through the cities, go down into the dungeons floor by floor and step through the portals to the planes.

**[Open EQ Pilot](https://eqpilot.app/)**

It runs in the browser with nothing to install. A computer with a graphics card gives the best picture. Phones work too.

## Get around

| Input | What it does |
|---|---|
| Scroll | Zoom toward the pointer |
| Drag, right-drag | Move, turn and tilt |
| Click a zone | Levels, ZEM, succor point and a link to the P99 wiki |
| V | Land and go on foot |
| F | Fly freely |
| / | Search for a zone, a place, a named monster or its loot |
| P | Named mobs, bosses and ground spawns off and on |

All controls are listed in [`atlas/README.md`](atlas/README.md).

## Help out

Ideas, bugs and patches are welcome.

* Something looks wrong? Press **Feedback** in the atlas. It fills in the place and the view for you.
* Wishes and bugs go in [Issues](https://github.com/anderbergpeter/eq-atlas/issues).
* Patches come in as [pull requests](https://github.com/anderbergpeter/eq-atlas/pulls). The code is in `atlas/js/` and the tools that build the world are in `atlas/tools/`.

## Run it yourself

Clone the repo, start a web server in its folder with `python -m http.server 8139` and open
`http://localhost:8139/atlas/`. On Windows, `Starta Norrath Atlas.bat` does the same.

How the world is measured and built is described in [`atlas/README.md`](atlas/README.md).

## Also in this repo

[`greater-faydark/`](greater-faydark/) is the small game it all started with, where you explore Kelethin as a wood elf
bard. [Play it here](https://eqpilot.app/greater-faydark/).

## About

Made by Abacs, Blue server - Europa.

EQ Pilot is a free, unofficial fan project. It is not affiliated with or endorsed by Daybreak Game Company or Project 1999. EverQuest is a registered trademark of Daybreak Game Company LLC. The original textures and models belong to Daybreak Game Company; the rest are our own or CC0. The shapes of the zones are measured from the game and the design of the world belongs to its owners. If you hold rights to anything here and want it changed, use the Feedback button and we will fix it.
