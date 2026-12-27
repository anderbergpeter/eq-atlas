# EQ Atlas

The whole world of EverQuest, as it is on Project 1999, as one 3D map in the browser. Zoom from space down to the
grass, walk through the cities, go down into the dungeons floor by floor and step through the portals to the planes.

**[Open EQ Atlas](https://anderbergpeter.github.io/eq-atlas/)**

It runs in the browser with nothing to install. A computer with a graphics card gives the best picture. Phones work too.

## Get around

| Input | What it does |
|---|---|
| Scroll | Zoom toward the pointer |
| Drag, right-drag | Move, turn and tilt |
| Click a zone | Levels, ZEM, succor point and a link to the P99 wiki |
| V | Land and go on foot |
| F | Fly freely |
| / | Search for a zone or a place |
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
bard. [Play it here](https://anderbergpeter.github.io/eq-atlas/greater-faydark/).

## About

Made by Abacs, who plays on the Blue server in the guild Europa. This is a fan project with no connection to Daybreak
or Project 1999. EverQuest belongs to Daybreak Game Company. The public map holds no models or textures from the game client.
