# Harvest Profit Farm

A low-poly 3D farm that is also a chart. Each beam of light is a Stardew Valley crop, and its height is the profit from 40 tiles over one 28-day season.

- **Pick a season** to fly to its field, and the whole valley changes with it: blossom, fireflies or falling leaves.
- **Tap a crop** for its full breakdown: harvests, seed cost, prices, revenue and profit.
- **Tap an animal** for its price, products, income over 28 days and how long it takes to pay off.
- **Tap a barn, a coop or its pen** for the gold, wood and stone it takes to build.
- **Barns** and **Coops** fly you over to the animals.
- Crops in **red pits** lose money.
- A **welcome window** explains the page and how the crop numbers are worked out. Reopen it with the light bulb.
- **Workshop** reads your save file and shows what you can craft right now, what is one ingredient short, and which chest everything is in. Tap a chest to look inside.

## Run it

There is no build step.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Three.js loads from a CDN, so you need to be online.

## Put it online

In the repo, go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Live updates

```bash
dotnet run --project helper
```

This serves the whole page at `http://localhost:5249` and watches your Stardew Valley saves folder, so the Workshop panel refreshes itself every time the game saves (go to bed, or save and quit). It's entirely optional, only listens on your own machine, and doesn't change the public GitHub Pages site at all.

## Run it on a home server

If something like Syncthing copies your saves folder to another machine (a home server, a NAS), you can run the same live-updating helper there instead, in Docker:

```bash
cp .env.example .env
# edit .env: set SAVES_FOLDER_HOST to where your saves end up on that machine
docker compose up -d
```

Then open `http://<that machine's address>:8095` (or whatever port you set in `.env`). The saves folder is mounted read-only, and the container restarts on its own if it ever stops unexpectedly.

**This helper has no login of any kind.** Keep it on your private LAN — never expose it to the internet.

## Controls

| | Mouse | Touch |
|---|---|---|
| Spin | Drag | One finger |
| Zoom | Scroll | Pinch |
| Move | Right-drag | Two fingers |

The buttons at the top right zoom, turn and reset the view, and turn the animal sounds on or off.

## What's here

| File | What it does |
|---|---|
| `index.html` | The page: scene, animals, seasons, controls and crop numbers |
| `workshop.js` | The Workshop: crafting recipes, the save reader and the panel |
| `farm-data.js` | The crop models, packed as text. Generated, so don't edit it by hand |
| `tools/build_model.py` | Sculpts the crops with [Sculta](https://github.com/wrong-nebula/sculta) and writes `farm-data.js` |

Good places to start tinkering in `index.html`:

- `PLOTS`, `YARDS`, `SHOP` and `LANES`: where the fields, pens, workshop and paths sit, and how far each is turned
- `LOOK`: every colour in the valley, in the order All, Spring, Summer, Fall
- `KINDS`: the shape, size, speed and voice of each animal
- `VOICES`: the sound each animal makes, built in code with no audio files
- `LIVE`: which animals live in which pen
- `BEASTS` and `HOMES`: the animal and building facts shown on the cards

## Your save file

The save is read inside your browser and never uploaded or changed. Only a short list of what your chests hold is remembered, in that browser. The game writes a new save when you go to bed, so load it again after that.

Crafting recipes are for game version 1.6.15, from the wiki's [recipe data](https://stardewvalleywiki.com/Modding:Recipe_data).

Never commit a save file here: `.gitignore` leaves them out.

## How the profit is worked out

- Planted on day 1, watered daily, and replanted on harvest day where needed
- Regular, silver and gold prices averaged equally; iridium left out
- Extra berries and bonus potatoes counted at the regular price
- Seeds are the only cost, at Pierre's or Oasis prices
- Fertiliser speed and farming professions are not included

Animal income is for one grown, fed animal over 28 days, selling regular-quality products raw. It leaves out the building and hay.

Prices, growth times and building costs come from the Stardew Valley Wiki: [Crops](https://stardewvalleywiki.com/Crops), [Animals](https://stardewvalleywiki.com/Animals), [Barn](https://stardewvalleywiki.com/Barn) and [Coop](https://stardewvalleywiki.com/Coop).

The letter shapes of the 3D names come from the [Pixel Game font](https://www.fontspace.com/pixel-game-font-f121080) by suhadidesign, which is free for personal, non-commercial use only. The font file itself isn't included.

This is an unofficial fan project, not affiliated with the makers of Stardew Valley. All models are original.
