# Stardew 3D Wiki

A small 3D wiki for Stardew Valley. Fly around a low-poly farm and tap things to see what they cost, need and earn. Plug in your own save file, and it also shows what you can craft from your own chests.

**[Open the farm](https://jdt-software.github.io/stardew-crops/)**. It runs in your browser, with nothing to install.

## What you can do

Four buttons along the bottom take you everywhere: **Season**, **Map**, **My farm** and **Search**. In the mines, underwater and inside a building, Map and Search move to the top corner.

- **Crops:** each beam of light is a crop, and its height is the profit from 40 tiles over one 28-day season. Crops in red pits lose money. Tap one for its bundles, who loves it as a gift, its keg and jar prices, and the last day you can plant it. With your save plugged in, it also shows which bundles still need it and how many you have.
- **Map:** a small drawn map of the whole farm. Tap a place to go there, even from the mines or underwater. The red dot shows where you are.
- **Search:** press Search, or `/`, and type a name. The camera goes to that crop, animal, building, fish, ore, gem, monster, mine chest, bundle or the tavern. Type an item, like honey, to see which bundles take it. Type a villager's name to fly to someone who knows them. With your save plugged in, it finds your chests, items and recipes.
- **Seasons:** press Season, then pick Spring, Summer or Fall, and the whole valley changes with it. In spring, tulips, dandelions and daffodils open across the grass and along the paths.
- **Time of day:** the slider under the seasons runs from 6 AM to 2 AM. It gets dark at 8 PM, or 7 PM in fall, and the stars, windows and lamps come out. Animals head home at 5 PM and sleep from 7 PM. Here they sleep outside the door, so you can still tap them.
- **Animals:** what each one costs, makes and earns.
- **Barns and coops:** what they take to build, and who can live there.
- **Fishing:** pick Fishing on the map, tap the fish that jumps out and follow it down to swim with all 56 fish. It opens at the season and hour you picked on the farm. Change the water, season, hour or weather to see what bites, then pick a bait to see what it changes. With your save plugged in, fish you haven't caught show as shadows, and bundle fish are marked.
- **Mines:** pick Mines on the map, then tap the mine cart by the mountain and ride the lift through all 120 floors. Tap any ore, gem, monster or chest to see where it's found, what it's worth and what it drops. With your save plugged in, the floors you haven't reached stay dark and your next chest is marked.
- **Community Center:** pick it on the map, or press My farm, then Bundles, and step inside. Each of the six rooms has a shelf for every bundle, with the items on it. Tap one to see how many it takes, what quality, and where to get them. With your save plugged in, items you still need show as dark shapes, and the card tells you which chest has them. Without a save you see the standard bundles, and games with remixed bundles differ.
- **Villagers:** twelve people are out and about on the map, and six more are in the tavern. They aren't the game's villagers, but they know them. Tap one to hear about someone and see that villager's birthday, home, favourite gifts and usual spots. Tap a gift with an arrow to go to where it comes from. With your save plugged in, you also see your hearts and this week's gifts, and there's a cake out when a birthday is today or tomorrow.
- **Tavern:** pick Tavern on the map, then step inside. Look around the bar, the fire and the pool table, and tap whoever is in. It's our own tavern, not the one in the game.
- **Today:** press My farm, then Today, or tap the notice board by the crafting shed. With your save plugged in, it lists festivals and birthdays for today and tomorrow, crops you have three days or less to plant, fish you haven't caught that bite today, and your next mine chest. Tap a crop, fish, chest or villager to go there. With the helper running, it updates whenever the game saves.
- **Crafting:** press My farm, then Crafting. It shows what you can make right now, what is one ingredient short, and which chest everything is in.

With your save plugged in, My farm counts what's on today, what you can make and which bundles are left. The red number on the button is today's.

The light bulb in the corner explains the page and how the numbers are worked out.

## Plug in your save

There are three ways to connect your save. Pick the one that suits you.

| | Best for | Updates by itself |
|---|---|---|
| [1. Drop the file on the page](#1-drop-the-file-on-the-page) | A quick look on a computer, nothing to install | No |
| [2. Run the helper on your computer](#2-run-the-helper-on-your-computer) | Keeping the farm open while you play | Yes |
| [3. Run the helper on a home server](#3-run-the-helper-on-a-home-server) | Using it from your phone or other devices | Yes |

### Where your save is

| System | Saves folder |
|---|---|
| Windows | `%AppData%\StardewValley\Saves` |
| macOS | `~/.config/StardewValley/Saves` |
| Linux | `~/.config/StardewValley/Saves` |

Each farm has its own folder, named like `FarmName_123456789`. The save is the file inside it **with the same name as the folder**. Ignore `SaveGameInfo` and anything ending in `_old`.

The game writes a new save when you go to bed.

### 1. Drop the file on the page

1. Open the farm on the computer you play on, and find your save in the folder above.
2. Drag the save file from its folder and drop it anywhere on the farm.

**Crafting** opens with everything in your chests. After you've played another day, drop the file again, or press **Load newer save** and choose it.

### 2. Run the helper on your computer

The helper is a small program that watches your saves folder and updates the page whenever the game saves. You need [Git](https://git-scm.com/downloads) and the [.NET 10 SDK](https://dotnet.microsoft.com/download).

```bash
git clone https://github.com/JDT-Software/stardew-crops.git
cd stardew-crops
dotnet run --project helper
```

Then open <http://localhost:5249>. Your chests appear without choosing a file.

On Windows and Linux it finds your saves by itself. On macOS, or if your saves are somewhere else, tell it where to look:

```bash
Stardew__SavesFolder="$HOME/.config/StardewValley/Saves" dotnet run --project helper
```

In Windows PowerShell, that is:

```powershell
$env:Stardew__SavesFolder = "D:\path\to\Saves"
dotnet run --project helper
```

### 3. Run the helper on a home server

This works on any machine with [Docker](https://docs.docker.com/get-started/get-docker/) that stays on.

**First, get your saves onto the server.** Use any tool that keeps a folder in sync, such as [Syncthing](https://syncthing.net/). Make it one way, from the computer you play on to the server, so nothing on the server can change your real saves. Keep a backup of your saves folder before you set it up.

**Then start the helper on the server:**

```bash
git clone https://github.com/JDT-Software/stardew-crops.git
cd stardew-crops
cp .env.example .env
```

Edit `.env`:

| Setting | What it does |
|---|---|
| `SAVES_FOLDER_HOST` | The full path of the synced saves folder on the server. Required |
| `PORT` | The port to open the farm on. The default is 8095 |
| `ALLOWED_HOSTS` | The names and addresses you open it by, separated by semicolons. Any are allowed if you leave it out |

```bash
docker compose up -d --build
```

Open `http://your-server:8095` from any device on your network.

To update to a newer version:

```bash
git pull
docker compose up -d --build
```

> **The helper has no login.** Keep it on your home network or a private VPN, and don't open its port to the internet.

### If your chests don't show up

- **It says "Plug in your save":** you're on the public site, or a copy that isn't served by the helper. Open the helper's own address instead.
- **"Helper running, no save found yet":** the saves folder setting is wrong, or nothing has synced yet. It should be the folder that *contains* your farm's folder.
- **It shows an old day:** sleep in the game first, then check that your sync tool is running.
- **To see what the helper is doing on a server:** `docker compose logs --tail 50`

## Your save stays yours

- The save is read in your browser. The public site never uploads it.
- The helper only ever reads your saves. In Docker, the folder is mounted read-only.
- Your browser remembers a short summary, like what is in your chests, your progress and your hearts with villagers, so the page can show it next time.
- If you fork this repo, never commit a save file. `.gitignore` leaves them out.

## Controls

| | Mouse | Keyboard | Touch |
|---|---|---|---|
| Spin | Drag | Q and E | One finger |
| Zoom | Scroll | + and - | Pinch |
| Move | Right-drag | W A S D or the arrows | Two fingers |

Hold Shift to move faster. In the mines, W and S ride the lift and A and D look around. Underwater, W and S move closer and further back.

Tap a crop, animal, building or name to zoom in on it. The house button brings you back to the whole farm, even from the mines or underwater. Press `/` to search, then the arrows and Enter to choose. Esc or a tap outside closes an open panel.

## How the profit is worked out

- 40 tiles of one crop over one 28-day season
- Planted on day 1, watered daily, and replanted on harvest day where needed
- Regular, silver and gold prices averaged equally; iridium left out
- Extra berries and bonus potatoes counted at the regular price
- Seeds are the only cost, at Pierre's or Oasis prices
- Fertiliser speed and farming professions are not included

Animal income is for one grown, fed animal over 28 days, selling regular-quality products raw. It leaves out the building and hay.

Crafting recipes are for game version 1.6.15.

## Change it or host your own

The page has no build step. Serve the folder with any web server, for example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Three.js loads from a CDN, so you need to be online. To put your own copy online, use any static host. On GitHub, that is **Settings → Pages → Deploy from a branch**, then `main` and `/ (root)`.

`index.html` loads the other `.js` files with a `?v=` number on the end, so browsers don't keep an old cached copy of one file alongside a new one of the other. Raise that file's number whenever you change it.

| File | What it does |
|---|---|
| `index.html` | The page: scene, animals, seasons, controls and crop numbers |
| `workshop.js` | Crafting: the recipes, the save reader and the panel |
| `today.js` | The Today board: festivals, birthdays and what they mean for the day in your save |
| `villagers.js` | The villagers: what each one loves and where to find them |
| `people.js` | The people: puts heads, bodies, colours and animations together |
| `folk.js` | Who is out on the map, what they do and what they say |
| `people-data.js` | The people's models and animations, packed as text. Loaded along with the farm. Generated, so don't edit it by hand |
| `gear-data.js` | The people's hats, hair, beards and tools, packed the same way |
| `crop-data.js` | The crop models, packed as text. Generated, so don't edit it by hand |
| `farm-data.js` | The soil beds and columns, packed as text. Generated, so don't edit it by hand |
| `fishing.js` | The underwater world: every fish's facts, the scene and its panel |
| `mines.js` | The mines: every monster, ore and chest by floor, the scene and the lift |
| `hall.js` | The inside of the Community Center: its rooms and what each bundle still needs |
| `hall-data.js` | The rooms, shelves and goods, packed as text. Generated, so don't edit it by hand |
| `tavern.js` | The inside of the tavern: the bar, the fire, the pool table and who is in |
| `tavern-data.js` | The tavern's room and furniture, packed as text. Generated, so don't edit it by hand |
| `fish-data.js` | The fish models, packed as text. Generated, so don't edit it by hand |
| `scenery-data.js` | The fences, gates, lampposts, path bricks, flowers, notice board, Community Center and tavern, packed as text. Generated, so don't edit it by hand |
| `helper/` | The program that watches your saves and serves the page (.NET) |
| `helper.Tests/` | Tests for the helper. Run them with `dotnet test helper.Tests` |
| `tools/build_crops.py` | Sculpts the crops with [Sculta](https://github.com/wrong-nebula/sculta) and writes `crop-data.js` |
| `tools/build_model.py` | Sculpts the soil beds and columns and writes `farm-data.js` |
| `tools/build_fish.py` | Sculpts the fish with Sculta and writes `fish-data.js` |
| `tools/build_scenery.py` | Sculpts the fences, gates, lampposts, path bricks, flowers, notice board, Community Center and tavern with Sculta and writes `scenery-data.js` |
| `tools/build_gear.py` | Sculpts the people's hats, hair, beards and tools with Sculta and writes `gear-data.js` |
| `tools/build_people.py` | Packs [KayKit Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) (CC0) into `people-data.js`. The script says which files to download |
| `tools/build_hall.py` | Sculpts the inside of the Community Center with Sculta and writes `hall-data.js` |
| `tools/build_tavern.py` | Sculpts the inside of the tavern with Sculta, adds furniture from KayKit's [Furniture Bits](https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0) and [Dungeon Remastered](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0) (both CC0), and writes `tavern-data.js`. The script says which files to download |
| `tools/pack.py` | Shared by the scripts above: runs Sculta and packs the result |

Good places to start tinkering in `index.html`:

- `LOOK`: every colour in the valley, in the order All, Spring, Summer, Fall
- `DARK_AT`, `HOMEWARD` and `BEDTIME`: when it gets dark in each season, and when the animals go home and to sleep
- `FLOWERS` and `BLOOM`: which flowers grow in the grass, and how open they are in each season
- `PLOTS`, `YARDS`, `SHOP` and `LANES`: where the fields, pens, crafting shed and paths sit. The drawn map follows them by itself
- `KINDS`: the shape, coat, size and speed of each animal, sculpted in code with `loft()`
- `LIVE`: which animals live in which pen
- `barnShape` and `coopShape`: the buildings, put together from shared boards, logs, roofs and windows
- `MORE`: each crop's gifts, bundles and tips
- `BEASTS` and `HOMES`: the animal and building facts shown on the cards

## Credits

- Prices, growth times, gifts, bundles, building costs and recipes come from the [Stardew Valley Wiki](https://stardewvalleywiki.com): [Crops](https://stardewvalleywiki.com/Crops), [Animals](https://stardewvalleywiki.com/Animals), [Barn](https://stardewvalleywiki.com/Barn), [Coop](https://stardewvalleywiki.com/Coop) and [recipe data](https://stardewvalleywiki.com/Modding:Recipe_data).
- Villagers' birthdays, homes, gifts and daily habits come from their own pages on the same wiki, and how hearts work from [Friendship](https://stardewvalleywiki.com/Friendship). Nightfall and the animals' bedtime come from [Day Cycle](https://stardewvalleywiki.com/Day_Cycle).
- The people and their animations are from [KayKit Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0), and much of the tavern's furniture from KayKit's [Furniture Bits](https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0) and [Dungeon Remastered](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0). KayKit is made by Kay Lousberg, who gives these packs away under CC0. Thank you!
- The other models are sculpted with [Sculta](https://github.com/wrong-nebula/sculta) or in the page's own code.
- The letter shapes of the 3D names come from the [Pixel Game font](https://www.fontspace.com/pixel-game-font-f121080) by suhadidesign, which is free for personal, non-commercial use only. The font file itself isn't included.

This is an unofficial fan project, not affiliated with the makers of Stardew Valley.
