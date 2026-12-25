# Roadmap

What to build next, broken into small steps. Written for Claude Code, but anyone can follow it.

To start or carry on, say:

> Read ROADMAP.md. Do the next unticked step only, then stop.

## How to work

**One step at a time. Never do a whole item in one go.**

For every step:

1. `git pull`, then find the first unticked box in the item you're on.
2. Do that step and nothing from the next one.
3. Open the page and look at it at 1280×760 and at phone size (412×839). Check there are no errors in the console.
4. Show a screenshot, say what changed in three sentences or fewer, and commit it locally.
5. **Stop and wait.** "Next" means tick the box, push, and do the next step. Anything else is feedback on this step.

Finish an item before starting another. If a step turns out bigger than it looks, split it here first and ask.

**Rules for the whole project**

- It's a wiki, not a game. No scores, energy or quests.
- Facts come from the [Stardew Valley Wiki](https://stardewvalleywiki.com). If a fact isn't in this file and you can't open the page, stop and ask. Never fill it in from memory.
- Saves are read-only. Never write, move, lock or delete anything in a saves folder.
- This repo is public. No save files, farm names, server names, addresses or personal paths.
- Leave the Pixel Game font file out of the repo.
- Phone screens are small. No new floating buttons. Use the bottom bar, search, or something to tap in the scene.
- Match the look that's there: low-poly, flat shading, chunky shapes. For any 3D modelling or remodelling, use [Sculta](https://github.com/wrong-nebula/sculta), through `tools/pack.py`. No paid 3D services.
- When you change a `.js` file, raise its `?v=` number in `index.html`.
- A new `.js` file also needs adding to `helper/Program.cs`, `Dockerfile` and the README table.
- Motion must stop for people who ask for reduced motion (`still.matches`).
- Before and after each 3D step, note `renderer.info.render.triangles` at phone size. If an item adds more than about 10%, say so before going on.

## Any time: monster drops

A small one, and a good way to try out the steps above. Everything else on the monster cards already matches the wiki.

**Where:** `MONSTERS` at the top of `mines.js`. Drops are the tenth field, written `Item 75%, Item 10%`.

- [x] **1. Fill in the four that are missing or vague.**

  | Monster | Drops |
  |---|---|
  | Green Slime | `Slime 75%, Sap 15%, Green Algae 10%, Amethyst 1.5%` |
  | Frost Jelly | `Slime 75%, Sap 50%, Winter Root 8%, Jade 2%` |
  | Red Sludge | `Slime 80%, Sap 50%, Coal 10%, White Algae 10%` |
  | Dust Sprite | `Coal 50%, Frozen Tear 2%, Crystal Fruit 2%, Coffee Bean 1%` |

  *Check:* open all four cards. The green bar at the bottom should read "Slime 75%", "Slime 75%", "Slime 80%" and "Coal 50%". Searching "slime" should list the three slimes.

## 1. Spring flowers

**Goal:** pick Spring and real flowers bloom across the valley.

**Where it is now:** the flowers are single gems on stems. They're placed in two spots in `index.html`: the `blooms` and `stems` lists in the big grass loop, and the `drift` and `stalk` lists near the tree stumps. Their colours change with the season through `bloomA`, `bloomB` and `bloomC` in `LOOK`, but their shape never does.

- [x] **1. Three flower models.** Add a daffodil, a dandelion and a tulip to `tools/build_scenery.py`. Each needs petals, a stem and a leaf, at 60 triangles or fewer. Rebuild `scenery-data.js`. Don't place them yet.
  *Check:* a close-up picture of all three side by side.
- [x] **2. Swap them in.** Use the new models where the gems are now. Keep the same order of `rnd()` calls, or every tree and tuft of grass will move.
  *Check:* a before and after from the same camera position. Only the flowers should differ.
- [x] **3. Make them bloom.** Add one value that eases to 1 in spring and to a lower number in other seasons, and scale the petals by it. Do it in the shader so nothing is updated flower by flower. Let the bloom spread outwards from the middle of the farm.
  *Check:* a short recording of All → Spring → Fall. With reduced motion on, the change should be instant.
- [x] **4. Dress the paths.** Add small clumps along `LANES` and the fence corners. Use `clear()` so none land on a path, field or pen. Use fewer on phones.
  *Check:* the triangle count at phone size, and a walk along the main path.
- [x] **5. Tidy up.** Add a line to the README. Remove any code the old gems leave behind.

## 2. Today board

**Goal:** a notice board by the crafting shed that says what matters today in your save.

**Where:** `readSave()` in `workshop.js` already has the season, rain, fish caught, bundles still needed, and the deepest mine floor. The day only exists inside a sentence (`day`), so it needs its own number. `MORE` and `lastDay()` in `index.html` hold crop gifts and planting dates.

- [x] **1. The day as a number.** Add the day of the month and the year to what `readSave()` returns. Saves remembered by the browser from before won't have them, so the page must still work without.
  *Check:* load a save and show both numbers. Then test with an older remembered save.
- [x] **2. The calendar.** Add the two tables below as data in a new `today.js`, with a function that takes a save and returns a plain list of lines. No design yet.
  *Check:* print the list for Spring 12, Summer 27, Fall 16 and Winter 16.
- [x] **3. What goes on the list, in this order.** Skip any that have nothing to say.
  1. Festival today or tomorrow, with its hours, and whether shops are shut
  2. Birthday today or tomorrow, with any crops they love from `MORE`
  3. Last chance to plant: crops whose last day is within three days
  4. Fish you haven't caught that bite today, bundle fish first, five at most
  5. The next mine chest you haven't reached
  *Check:* the same four days again, plus a rainy one.
- [x] **4. The panel.** Show the list in the same style as Crafting. With no save, show "Plug in your save" like Crafting does.
  *Check:* both screen sizes, with and without a save.
- [x] **5. The board itself.** Sculpt a wooden notice board with pinned papers and stand it by `SHOP`. Tapping it opens the panel.
  *Check:* it doesn't block the shed, the chests or the path.
- [x] **6. Make the lines tappable.** A crop, fish or chest should fly you there. The search code already does this (`land`, `swim` and `dig`), so move those out and share them. Add "Today" to search.
  *Check:* tap one of each kind.
- [x] **7. Live updates.** When the helper sends a new save, the board updates by itself. Update the README.

**Festivals**

| When | Festival | Hours | Shops |
|---|---|---|---|
| Spring 13 | Egg Festival | 9am to 2pm | Shut |
| Spring 15 to 17 | Desert Festival | 10am to 2am | Open |
| Spring 24 | Flower Dance | 9am to 2pm | Shut |
| Summer 11 | Luau | 9am to 2pm | Shut |
| Summer 20 to 21 | Trout Derby | 6:10am to 2am | Open |
| Summer 28 | Dance of the Moonlight Jellies | 10pm to 12am | Open in the day |
| Fall 16 | Stardew Valley Fair | 9am to 3pm | Shut |
| Fall 27 | Spirit's Eve | 10pm to 11:50pm | Open in the day |
| Winter 8 | Festival of Ice | 9am to 2pm | Shut |
| Winter 12 to 13 | SquidFest | 6:10am to 2am | Open |
| Winter 15 to 17 | Night Market | 5pm to 2am | Open |
| Winter 25 | Feast of the Winter Star | 9am to 2pm | Shut |

**Birthdays**

| Season | Day and villager |
|---|---|
| Spring | 4 Kent, 7 Lewis, 10 Vincent, 14 Haley, 18 Pam, 20 Shane, 26 Pierre, 27 Emily |
| Summer | 4 Jas, 8 Gus, 10 Maru, 13 Alex, 17 Sam, 19 Demetrius, 22 Dwarf, 24 Willy, 26 Leo |
| Fall | 2 Penny, 5 Elliott, 11 Jodi, 13 Abigail, 15 Sandy, 18 Marnie, 21 Robin, 24 George |
| Winter | 1 Krobus, 3 Linus, 7 Caroline, 10 Sebastian, 14 Harvey, 17 Wizard, 20 Evelyn, 23 Leah, 26 Clint |

Sources: [Calendar](https://stardewvalleywiki.com/Calendar), [Festivals](https://stardewvalleywiki.com/Festivals)

## 3. Community Center

**Goal:** a building you can go into, where each room shows what its bundles still need.

**Where:** `needs()` in `workshop.js` reads the bundles from the save, but only keeps the item and the bundle name. The save also has the room, how many, what quality, and how many slots are left. `mines.js` shows how to build a cut-open world with its own scene, way in and way out.

**Rooms and what finishing them gives you:** Crafts Room (bridge to the quarry), Pantry (greenhouse), Fish Tank (the glittering boulder goes), Boiler Room (minecarts), Bulletin Board (two hearts with villagers you can't date), Vault (the bus runs again).

- [ ] **1. Read everything.** Make `needs()` keep the room, amount, quality and slots left, and count finished bundles per room. The fish and crop cards use `need`, so they must keep working.
  *Check:* print the rooms from a real save and compare with the game. Then check a fish card and a crop card that say "Still needed".
- [ ] **2. Pick a spot.** Put a plain grey box where the building could go, with a path to it. Suggest two places.
  *Check:* wait for a choice before sculpting anything.
- [ ] **3. The outside.** Our own old hall in the style of the barns, not a copy of the game's art. It should look more repaired as more rooms are finished.
- [ ] **4. One room.** Build the way in and only the Pantry, cut open like the mines.
  *Check:* this sets the style, so get it approved before step 5.
- [ ] **5. The other five rooms.** One commit for each room.
- [ ] **6. The cards.** Tap a room to see its bundles and what's missing. Items the wiki has should be tappable. Show "you have it, in this chest" when you do.
- [ ] **7. Without a save.** Show the standard bundles from the [Bundles](https://stardewvalleywiki.com/Bundles) page, and say that remixed games differ.
- [ ] **8. Finish.** Add it to search, the bottom bar if it fits on a phone, and the README.

## 4. Villagers

**Goal:** everyone's birthday, loved gifts, and where to find them.

**No character models.** The villagers are the game's own characters, so don't draw or sculpt them. Give each one a mailbox of our own design instead, with their name and a colour. It's also far less work.

- [ ] **1. One card.** Take one villager from the wiki: birthday, loved gifts, address, and a short line on where they usually are. Open it from search.
  *Check:* approve the card before doing the rest.
- [ ] **2. The other 33, a season at a time.** Four commits, using the birthday table above. Read each villager's own page.
  *Check:* pick three from each batch and compare them with the wiki.
- [ ] **3. The mailboxes.** One model, coloured per villager. Suggest a spot for them, such as a small green by the entrance.
- [ ] **4. Hook things up.** Crop cards say who loves a crop, so make those names tappable. Do the same for birthdays on the Today board.
- [ ] **5. Your save.** Show hearts, and whether you've talked to them and given gifts this week.
  *Check:* compare with the game's own social page.
- [ ] **6. Finish.** Update the README and the welcome box.

## 5. Winter

**Goal:** a fourth season with snow, ice and what little grows.

**Careful:** a lot of the code expects three farming seasons (`SEASONS`, `DATA`, `PLOTS`, and loops up to 3). `LOOK` and `LIGHT` have four columns: All, Spring, Summer, Fall. Search for all of these before starting. Don't add a fourth row to `DATA`.

**Facts:** almost nothing grows outside. Powdermelon takes 7 days, gives up to 3 harvests a season and sells for 60g. Its seeds aren't sold in shops. Winter Seeds and Fiber Seeds also take 7 days. Bee houses make no honey, and animals can't go outside. Source: [Winter](https://stardewvalleywiki.com/Winter)

- [ ] **1. The button and the light.** Add a fifth column to `LOOK` and `LIGHT`, and a Winter button. Only colours change.
  *Check:* the bottom bar still fits on a phone, and the other four looks are unchanged.
- [ ] **2. Snow falling.** Add snowflakes to `DRIFT`.
- [ ] **3. Snow on things.** White tops on roofs, trees, fences and rocks. Try it in the shader first, using which way each face points, so no new models are needed.
  *Check:* frame rate and triangles at phone size.
- [ ] **4. Ice.** Freeze the pond by the coops. Leave the lake open, because you can still fish in winter.
- [ ] **5. Animals indoors.** Move them into their barns and coops. Their names and cards must still work.
- [ ] **6. The fields.** Clear them, and give Powdermelon a small bed and a card. Say on the card that it isn't sold.
- [ ] **7. Join it up.** Open Fishing in winter when Winter is picked. Open the farm in the save's own season. Update the README.

## 6. The smaller ones

Do these in any order, one at a time.

### 6a. Museum collection

**Where:** the save's donated items are already read into `museum`. The mineral cards use it.

- [ ] **1. The list.** Get every artifact and mineral, with its item number, from the [Museum](https://stardewvalleywiki.com/Museum) page and the pages it links to.
  *Check:* the totals match the wiki.
- [ ] **2. The panel.** Show what's donated, what's missing, and where to find what's missing.
- [ ] **3. The rewards.** Show the next reward and how many more items it needs.
- [ ] **4. Finish.** Make mine finds tappable, then add search and the README.

### 6b. Skull Cavern

**Where:** `mines.js`. The cavern has no lift and no last floor, so it needs its own way of moving around.

- [ ] **1. The facts.** Monsters, ores, chests, how to get in, and how floors get harder, from the [Skull Cavern](https://stardewvalleywiki.com/Skull_Cavern) page. Put them in a table here first.
  *Check:* get the table approved.
- [ ] **2. The plan.** Suggest how you'd move through it and which depths to show. Words and one sketch only.
- [ ] **3. One floor.** Build it and get the style approved.
- [ ] **4. The monsters.** Three or four to a commit, in our own style like the ones in the mines.
- [ ] **5. The rest.** Remaining floors, cards, the way in, search and the README. Check it doesn't slow the farm.

### 6c. Cooking

**Where:** `workshop.js` already works out what you can craft from your chests. Cooking is the same sum with other recipes.

- [ ] **1. The recipes.** Get them from the [Cooking](https://stardewvalleywiki.com/Cooking) page, in the same shape as `RECIPES`. Some take "any egg", "any milk" or "any fish".
  *Check:* pick ten at random and compare with the wiki.
- [ ] **2. The save.** Read which recipes you know.
  *Check:* compare with the game's own list.
- [ ] **3. The panel.** A Crafting and Cooking switch at the top of the panel. Keep the same four tabs.
- [ ] **4. What it's good for.** Energy, health, buffs and price.
- [ ] **5. Finish.** Search and the README.

### 6d. Artisan machines

**Where:** crop cards already show keg, jar and honey prices, worked out by `made()` in `index.html`.

| Machine | Makes | Time | Sells for |
|---|---|---|---|
| Keg | Wine, from fruit | About 6¼ days | 3 × the fruit |
| Keg | Juice, from vegetables | About 4 days | 2¼ × the vegetable |
| Keg | Pale ale, from hops | About 1½ days | 300g |
| Keg | Beer, from wheat | About 1 day | 200g |
| Keg | Mead, from honey | 10 hours | 300g |
| Keg | Coffee, from 5 beans | 2 hours | 150g |
| Preserves jar | Jelly or pickles | 2 to 3 days | 2 × the crop, plus 50g |
| Bee house | Honey | 4 days | 100g, plus 2 × the nearby flower |

Sources: [Keg](https://stardewvalleywiki.com/Keg), [Preserves Jar](https://stardewvalleywiki.com/Preserves_Jar), [Honey](https://stardewvalleywiki.com/Honey)

- [ ] **1. The rest of the facts.** Add the cheese press, mayonnaise machine, loom, oil maker, cask, fish smoker and dehydrator to the table.
- [ ] **2. Best use on the crop card.** One line saying whether the keg or the jar earns more per day.
  *Check:* work out two by hand and compare.
- [ ] **3. The machines.** Stand a keg, a jar and a cheese press by the shed, each with a card.
- [ ] **4. Animal cards.** Link what each animal makes to the machine it goes in.
- [ ] **5. Finish.** Search and the README.
