# Harvest Profit Farm

A low-poly 3D farm that is also a chart. Each column is a Stardew Valley crop, and its height is the profit from 40 tiles over one 28-day season.

- **Pick a season** and the whole valley changes with it: blossom, fireflies or falling leaves.
- **Tap a crop** for its full breakdown: harvests, seed cost, prices, revenue and profit.
- **Tap an animal** to say hello.
- Crops in **red pits** lose money.

## Run it

There is no build step.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Three.js loads from a CDN, so you need to be online.

## Put it online

In the repo, go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Controls

| | Mouse | Touch |
|---|---|---|
| Spin | Drag | One finger |
| Zoom | Scroll | Pinch |
| Move | Right-drag | Two fingers |

The buttons at the top right zoom, turn and reset the view.

## What's here

| File | What it does |
|---|---|
| `index.html` | The page: scene, animals, seasons, controls and crop numbers |
| `farm-data.js` | The crop models, packed as text. Generated, so don't edit it by hand |
| `tools/build_model.py` | Sculpts the crops with [Sculta](https://github.com/wrong-nebula/sculta) and writes `farm-data.js` |

Good places to start tinkering in `index.html`:

- `LOOK`: every colour in the valley, in the order All, Spring, Summer, Fall
- `KINDS`: the shape, size, speed and voice of each animal
- `addAnimal(...)`: how many animals there are, and where they live

## How the profit is worked out

- Planted on day 1, watered daily, and replanted on harvest day where needed
- Regular, silver and gold prices averaged equally; iridium left out
- Extra berries and bonus potatoes counted at the regular price
- Seeds are the only cost, at Pierre's or Oasis prices
- Fertiliser speed and farming professions are not included

Prices and growth times come from the [Stardew Valley Wiki](https://stardewvalleywiki.com/Crops).

This is an unofficial fan project, not affiliated with the makers of Stardew Valley. All models are original.
