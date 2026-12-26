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
- New buildings need room. Leave at least 15 between one thing and the next, and use the places kept free in `LATER` once item 5 has added them.
- Once the new bar is in, it stays at four buttons. New places go on the map, new seasons under Season, and anything from the save under My farm.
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

- [x] **1. Read everything.** Make `needs()` keep the room, amount, quality and slots left, and count finished bundles per room. The fish and crop cards use `need`, so they must keep working.
  *Check:* print the rooms from a real save and compare with the game. Then check a fish card and a crop card that say "Still needed".
- [x] **2. Pick a spot.** Put a plain grey box where the building could go, with a path to it. Suggest two places.
  *Check:* wait for a choice before sculpting anything.
- [x] **3. The outside.** Our own old hall in the style of the barns, not a copy of the game's art. It should look more repaired as more rooms are finished.
- [x] **4. One room.** Build the way in and only the Pantry, cut open like the mines.
  *Check:* this sets the style, so get it approved before step 5.
- [x] **5. The other five rooms.** One commit for each room.
- [x] **6. The cards.** Tap a room to see its bundles and what's missing. Items the wiki has should be tappable. Show "you have it, in this chest" when you do.
- [x] **7. Without a save.** Show the standard bundles from the [Bundles](https://stardewvalleywiki.com/Bundles) page, and say that remixed games differ.
- [x] **8. Finish.** Add it to search, the bottom bar if it fits on a phone, and the README.

## 4. Villagers

**Goal:** a valley with people in it. A few are in a tavern, at the bar, at the pool table and by the fire. The rest are out on the map, doing something that fits the place. Tap someone and they tell you about the villagers they know: birthday, loved gifts and where to find them.

**The look:** the mock-ups were in `docs/people` until step 14 deleted them, and are still in the git history. Match these people, and build the real thing properly. The hearts and the "not talked to yet" on the card are made up.

**The people are our own.** The villagers are the game's own characters, so don't model them or make anyone look close to them, and don't work from pictures of them. Our people never use a villager's name as their own: the smith talks about Clint, but isn't Clint. Don't copy the game's saloon either. Each card links to that villager's page on the wiki, where you can see them.

**Where they come from:** [KayKit Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0), a free pack with a CC0 licence, so it can go in this repo. The furniture is from the same maker: [Furniture Bits](https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0) and [Dungeon Remastered](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0). Check the licence file in each one before using it.

- The five characters share one skeleton, so any head goes on any body, and every animation fits all of them.
- Take off the helmets, capes and weapons. Add our own hats, goggles and tools on the head and hand bones.
- The texture is a grid of colour ramps, eight across and four down. New clothes, hair and skin only mean repainting a few squares. `CELL` in `mockup.js` says which.
- Give each person a mix of head, body, hat and colours that doesn't look like any villager, above all the ones they talk about.

**How it works:** tapping a person shows a speech bubble with one line, plus the names they know. One name opens its card straight away. With two or three, tap the one you want. Write the lines ourselves, and keep them true to the wiki.

| Where | Who you tap | They know |
|---|---|---|
| Tavern | The barkeeper | Gus, Emily |
| Tavern | The regular at the bar | Pam |
| Tavern | The reader by the fire | Shane |
| Tavern | The straw hat by the fire | Abigail |
| Tavern | The pool player taking a shot | Sam |
| Tavern | The pool player waiting | Sebastian |
| Crafting shed | The smith | Clint |
| Lake | The fisher on the jetty | Willy, Elliott |
| Lake | The shell collector | Alex, Leo |
| Mountain | The miner with a lantern | Linus, Dwarf |
| Mountain | The carpenter sawing a plank | Robin, Demetrius, Maru |
| Barns | The farmhand with hay | Marnie, Jas, Vincent |
| Community Center | The letter carrier | Lewis, Penny, Harvey |
| Community Center | The friend on the bench | George, Jodi, Kent |
| Crop beds | The gardener with a watering can | Evelyn, Caroline |
| Crop beds | The seed seller with a cart | Pierre, Haley |
| Edge of the trees | The mushroom picker | Leah, Wizard, Krobus |
| Edge of the trees | The traveller with a backpack | Sandy |

- [x] **1. One card.** Take one villager. Birthday and loved gifts are in the table below. Get their address and a short line on where they usually are from their own wiki page. Show the gifts as chips, link to their page, and open the card from search.
  *Check:* approve the card before doing the rest.
- [x] **2. The other 33, a season at a time.** Four commits, in the order of the table below.
  *Check:* pick three from each batch and compare them with the wiki.
- [x] **3. Pack the people.** A script in `tools/` that takes the five characters and only the animations we use, and writes `people-data.js`. Leave out the weapons, capes and the other animations. Load it after the farm is on screen, so the first view isn't slower.
  *Check:* the file is about 1 MB (store positions and normals as small whole numbers), and a picture of all five standing side by side.
- [x] **4. The smith.** The first person, in the crafting shed. Use the `1H_Melee_Attack_Chop` animation, with the hammer in the hand instead of the one that moves by itself now. Stop the swing when it meets the hot bar, and set off the sparks at that moment. Tapping the smith opens Clint's card, and the rest of the shed still opens Crafting.
  *Check:* this sets the style for everyone, so get it approved. The hammer never goes through the anvil.
- [x] **5. The lake.** The fisher on the jetty with a rod and float (sitting legs from `Sit_Chair_Idle`, arms from `2H_Ranged_Aiming`), and the shell collector on the bank. This is where the speech bubble with more than one name comes in.
  *Check:* tapping them never starts the dive, and the jumping fish still works.
- [x] **6. Everyone else outside.** Three commits: the mountain and the barns, the Community Center and the crop beds, then the edge of the trees.
  *Check:* nobody stands on a path, in a pen or inside a beam, and they can all be tapped at phone size.
- [x] **7. Pick a spot for the tavern.** Put a plain box where it could go, with a path to it. Suggest two places. *Picked: behind the lake, with a path round the left bank.*
  *Check:* wait for a choice before building anything.
- [x] **8. The outside.** Our own small tavern, in the style of the barns and the hall, with a sign and warm windows.
- [x] **9. The room and the bar.** Step inside, the way `hall.js` does it. Wooden walls, lamps, shelves of bottles, barrels, the barkeeper, and the regular on a stool.
  *Check:* get the room approved before step 10.
- [x] **10. The fire and the pool table.** A stone fireplace with two armchairs, a rug and a sleeping cat. A pool table with two players.
- [x] **11. Make it feel alive.** The fire flickers, one player lines up a shot, someone sips, the barkeeper wipes the bar. The pack's idle animations do most of it. Start each one at a different moment, so nobody moves in step. Outside, the float bobs and the saw moves. Everyone holds still with reduced motion.
  *Check:* frame rate on a phone. Each person is about 4,000 triangles, so make each one a single mesh, and don't draw or move anyone who is far away or off screen.
- [x] **12. Hook things up.** Crop cards say who loves a crop, so make those names tappable. Do the same for birthdays on the Today board. Gifts on a villager's card should fly to that crop, fish or gem if we have it. Searching a villager flies to the person who knows them.
- [x] **13. Your save.** Show hearts, and whether you've talked to them and given gifts this week. When a villager has a birthday today or tomorrow, the person who knows them has a small cake.
  *Check:* compare with the game's own social page and the Today board.
- [x] **14. Finish.** Add the tavern to search, and to the bottom bar if it fits on a phone. Update the README and the welcome box, credit KayKit in the README, and delete `docs/people`.

| Birthday | Villager | Where | Everything they love |
|---|---|---|---|
| Spring 4 | Kent | Community Center | Fiddlehead Risotto, Roasted Hazelnuts |
| Spring 7 | Lewis | Community Center | Autumn's Bounty, Glazed Yams, Green Tea, Hot Pepper, Vegetable Medley |
| Spring 10 | Vincent | Barns | Cranberry Candy, Green Frog Egg, Ginger Ale, Grape, Pink Cake, Snail |
| Spring 14 | Haley | Crop beds | Coconut, Fruit Salad, Pink Cake, Sunflower |
| Spring 18 | Pam | Tavern | Beer, Cactus Fruit, Glazed Yams, Mead, Pale Ale, Parsnip, Parsnip Soup, Piña Colada |
| Spring 20 | Shane | Tavern | Beer, Hot Pepper, Pepper Poppers, Pizza |
| Spring 26 | Pierre | Crop beds | Fried Calamari, Price Catalogue |
| Spring 27 | Emily | Tavern | Amethyst, Aquamarine, Cloth, Emerald, Jade, Parrot Egg, Ruby, Survival Burger, Topaz, Wool |
| Summer 4 | Jas | Barns | Ancient Doll, Fairy Box, Fairy Rose, Pink Cake, Plum Pudding, Strange Doll (green), Strange Doll (yellow) |
| Summer 8 | Gus | Tavern | Diamond, Escargot, Fish Taco, Orange, Tropical Curry |
| Summer 10 | Maru | Mountain | Battery Pack, Cauliflower, Cheese Cauliflower, Diamond, Dwarf Gadget, Gold Bar, Iridium Bar, Miner's Treat, Pepper Poppers, Radioactive Bar, Rhubarb Pie, Strawberry |
| Summer 13 | Alex | Lake | Complete Breakfast, Jack Be Nimble Jack Be Thick, Salmon Dinner |
| Summer 17 | Sam | Tavern | Cactus Fruit, Maple Bar, Pizza, Tigerseye |
| Summer 19 | Demetrius | Mountain | Bean Hotpot, Ice Cream, Rice Pudding, Strawberry |
| Summer 22 | Dwarf | Mountain | Amethyst, Aquamarine, Emerald, Jade, Lava Eel, Lemon Stone, Omni Geode, Ruby, Topaz |
| Summer 24 | Willy | Lake | Catfish, Diamond, Gold Bar, Iridium Bar, Jewels Of The Sea, Mead, Octopus, Pumpkin, Sea Cucumber, Sturgeon, The Art O' Crabbing |
| Summer 26 | Leo | Lake | Duck Feather, Mango, Ostrich Egg, Parrot Egg, Poi |
| Fall 2 | Penny | Community Center | All books, Diamond, Emerald, Melon, Poppy, Poppyseed Muffin, Red Plate, Roots Platter, Sandfish, Tom Kha Soup |
| Fall 5 | Elliott | Lake | Crab Cakes, Duck Feather, Lobster, Pomegranate, Squid Ink, Tom Kha Soup |
| Fall 11 | Jodi | Community Center | Chocolate Cake, Crispy Bass, Diamond, Eggplant Parmesan, Fried Eel, Pancakes, Rhubarb Pie, Vegetable Medley |
| Fall 13 | Abigail | Tavern | Amethyst, Banana Pudding, Blackberry Cobbler, Chocolate Cake, Monster Compendium, Pufferfish, Pumpkin, Spicy Eel |
| Fall 15 | Sandy | Edge of the trees | Crocus, Daffodil, Mango Sticky Rice, Sweet Pea |
| Fall 18 | Marnie | Barns | Diamond, Farmer's Lunch, Pink Cake, Pumpkin Pie |
| Fall 21 | Robin | Mountain | Goat Cheese, Peach, Spaghetti, Woody's Secret |
| Fall 24 | George | Community Center | Fried Mushroom, Leek |
| Winter 1 | Krobus | Edge of the trees | Diamond, Iridium Bar, Monster Compendium, Monster Musk, Pumpkin, Void Egg, Void Mayonnaise, Wild Horseradish |
| Winter 3 | Linus | Mountain | Blueberry Tart, Cactus Fruit, Coconut, Dish O' The Sea, The Alleyway Buffet, Yam |
| Winter 7 | Caroline | Crop beds | Fish Taco, Green Tea, Summer Spangle, Tropical Curry |
| Winter 10 | Sebastian | Tavern | Green Frog Egg, Frozen Tear, Obsidian, Pumpkin Soup, Sashimi, Void Egg |
| Winter 14 | Harvey | Community Center | Coffee, Pickles, Super Meal, Truffle Oil, Wine |
| Winter 17 | Wizard | Edge of the trees | Book of Mysteries, Purple Mushroom, Solar Essence, Super Cucumber, Void Essence |
| Winter 20 | Evelyn | Crop beds | Beet, Chocolate Cake, Diamond, Fairy Rose, Raisins, Stuffing, Tulip |
| Winter 23 | Leah | Edge of the trees | Goat Cheese, Poppyseed Muffin, Salad, Stir Fry, Truffle, Vegetable Medley, Wine |
| Winter 26 | Clint | Crafting shed | Amethyst, Aquamarine, Artichoke Dip, Emerald, Fiddlehead Risotto, Gold Bar, Iridium Bar, Jade, Omni Geode, Ruby, Topaz |

Everyone also loves a Golden Pumpkin, Magic Rock Candy, Pearl, Prismatic Shard, Rabbit's Foot and Stardrop Tea, except where their own taste differs: one of these is hated by Penny (Rabbit's Foot) and one by Haley (Prismatic Shard).

Sources: [List of All Gifts](https://stardewvalleywiki.com/List_of_All_Gifts), [Calendar](https://stardewvalleywiki.com/Calendar)

## 5. More room

**Goal:** more space between things, room for what comes next, a small bar at the bottom, and people who are there from the start.

**The look:** `docs/room/map.jpg`, `night.jpg`, `bar.jpg` and `cards.jpg`. Everything in them ran in the real page. `docs/room/mockup.js` is the rough code behind the cards, the bar and the time of day. The two `.patch` files were made from commit `d657c9c`; if one doesn't apply, make the same changes by hand.

**What the survey found**

| | Now | Tested |
|---|---|---|
| Space between fields, pens and the shed | 5 to 10 | 17 to 31 |
| Triangles on a phone, opening view | 377,000 | about 411,000 |
| When people appear on a computer | 3 seconds after the farm at the earliest, and never while frames are slow | with the farm |
| How much of a person the card and bubble cover, 412 wide | up to 47% | 0% |
| The same at 360 × 640 | 70 to 100% | 0% |
| Buttons on the bottom bar | 11, soon 12 or more | 4 |

- [x] **1. People from the start.** Apply `docs/room/people-first.patch`. On a computer, `called` waits for `t-start>3000` and `!tuning` before it even fetches them. The patch fetches them straight away, and the map waits for them, 2.5 seconds at most.
  *Check:* on a computer and at phone size, nobody pops in after the farm is up.
- [x] **2. Cards on a phone.** At 620 wide or less, a card sits along the bottom, at most 42% of the height, and scrolls inside. What someone says sits right on top of it. The bottom bar hides while a card is open. The camera aims at the middle of the space that's left, and stands further back when that space is small.
  Two small ones while you're there: in the tavern on a computer, the pool player's head is in front of the barkeeper when you search for Gus or Emily. In a window about 1024 wide, Shane's bubble covers the "Back to the farm" button.
  *Check:* at 412 × 839 and 360 × 640, tap every person, one of each animal, a crop and a building. None of them is behind the card or the bubble.
- [x] **3. Men talk about men, women about women.** Use the table below. Nine people change, and some villagers move to someone else, so everyone only knows villagers of their own gender. Rewrite the lines to match, and keep them true to `villagers.js`. Update `Tavern.WHERE` and `CAKES`.
  With only five heads in the pack, sculpt a few beards, moustaches and hairstyles with Sculta to tell people apart. They are still our own people: nobody should look like a villager, above all the ones they talk about.
  *Check:* a picture of all 18 side by side, approved before you go on. Every villager is known by exactly one person.
- [x] **4. The bigger valley.** Apply `docs/room/spread.patch`. It moves the fields, pens, shed, lake, mine, Community Center and tavern apart, bends the paths to match, and pushes the hills, trees, fog, shadows and camera limits out. `KEEP` keeps trees away from people, and `LATER` keeps three places clear: the Museum on the town side, the desert with Skull Cavern in the far northwest, and a kitchen by the shed.
  *Check:* every button and search still lands in the right place. Note the triangles at phone size.
- [x] **5. Dress it.** The new gaps are mostly grass. Add small groves, rocks, flower patches and a few signposts where paths split. Finish the paths, so each one reaches its gate or door. Move the title so the top of the screen never cuts it off and it never hides the tavern. No tree in front of the tavern door.
  *Check:* get the opening view approved on a computer and a phone.
- [x] **6. The bar.** Four buttons in one strip: **Season**, **Map**, **My farm** and **Search**. Season opens the five seasons (Winter once it's built). My farm opens Today, Crafting and Bundles, each with a small count from the save. Search moves down from the top corner, and the Home button stays there. Esc or a tap outside closes a panel, and only one is open at a time.
  *Check:* everything the old 11 buttons did can still be reached. One row at 360 wide, and every button is at least 44 tall.
- [x] **7. The map.** A small drawn map, made from the real positions (`PLOTS`, `pens`, `LAKE` and so on) and the real paths, so it's never out of date. Tap a place to go there. A red dot shows where you are. It works from inside the mines, the lake, the hall and the tavern too.
  *Check:* every place can be tapped at 360 wide, and reached with the keyboard.
- [ ] **8. Time of day.** A slider under the seasons, from 6 AM to 2 AM, starting at noon. The sun moves across, dawn and dusk colour the sky, and stars and lit windows come out at night. It gets dark at 8 PM in spring and summer, 7 PM in fall and 6 PM in winter ([Day Cycle](https://stardewvalleywiki.com/Day_Cycle)). The Season button shows both, like "Fall, 7 PM".
  *Check:* crop names and signs can still be read at midnight. Frame rate on a phone while the slider moves.
- [ ] **9. The time matters.** Fishing opens at the season and hour you picked. Animals head for their building at 5 PM and are asleep by 7 PM ([Day Cycle](https://stardewvalleywiki.com/Day_Cycle)), but can still be tapped and found. The tavern's windows go dark at nightfall.
  *Check:* pick 9 PM in summer, open Fishing, and compare three fish with the wiki.
- [ ] **10. Finish.** README and welcome box, then delete `docs/room`.

| Person | | They know |
|---|---|---|
| The barkeeper | **man** | Gus |
| The regular at the bar | **woman** | Pam, Emily, Haley |
| The reader by the fire | man | Shane |
| The straw hat by the fire | woman | Abigail |
| The pool player taking a shot | **man** | Sam |
| The pool player waiting | man | Sebastian |
| The smith | **man** | Clint |
| The fisher | man | Willy, Elliott |
| The shell collector | **man** | Alex, Leo |
| The miner | man | Linus, Dwarf, Demetrius |
| The carpenter | **woman** | Robin, Maru |
| The farmhand | woman | Marnie, Jas, Penny |
| The letter carrier | **man** | Lewis, Harvey |
| The friend on the bench | man | George, Kent, Vincent |
| The gardener | woman | Evelyn, Caroline, Jodi |
| The seed seller | man | Pierre |
| The mushroom picker | **man** | Wizard, Krobus |
| The traveller | **woman** | Sandy, Leah |

Bold means they change. In the pack, `Knight`, `Barbarian` and `Rogue_Hooded` are the men's heads, and `Mage` and `Rogue` the women's.

## 6. Winter

**Goal:** a fourth season with snow, ice and what little grows.

**Careful:** a lot of the code expects three farming seasons (`SEASONS`, `DATA`, `PLOTS`, and loops up to 3). `LOOK` and `LIGHT` have four columns: All, Spring, Summer, Fall. Search for all of these before starting. Don't add a fourth row to `DATA`.

**Facts:** almost nothing grows outside. Powdermelon takes 7 days, gives up to 3 harvests a season and sells for 60g. Its seeds aren't sold in shops. Winter Seeds and Fiber Seeds also take 7 days. Bee houses make no honey, and animals can't go outside. Source: [Winter](https://stardewvalleywiki.com/Winter)

- [ ] **1. The button and the light.** Add a fifth column to `LOOK` and `LIGHT`, and Winter in the Season panel. Only colours change.
  *Check:* the five seasons still fit in the Season panel on a phone, and the other four looks are unchanged. Try it at noon, 6 PM and midnight.
- [ ] **2. Snow falling.** Add snowflakes to `DRIFT`.
- [ ] **3. Snow on things.** White tops on roofs, trees, fences and rocks. Try it in the shader first, using which way each face points, so no new models are needed.
  *Check:* frame rate and triangles at phone size.
- [ ] **4. Ice.** Freeze the pond by the coops. Leave the lake open, because you can still fish in winter.
- [ ] **5. Animals indoors.** Move them into their barns and coops. Their names and cards must still work.
- [ ] **6. The fields.** Clear them, and give Powdermelon a small bed and a card. Say on the card that it isn't sold.
- [ ] **7. Join it up.** Open Fishing in winter when Winter is picked. Open the farm in the save's own season. Update the README.

## 7. The smaller ones

Do these in any order, one at a time.

### 7a. Museum collection

**Where:** the save's donated items are already read into `museum`. The mineral cards use it.

- [ ] **1. The list.** Get every artifact and mineral, with its item number, from the [Museum](https://stardewvalleywiki.com/Museum) page and the pages it links to.
  *Check:* the totals match the wiki.
- [ ] **2. The panel.** Show what's donated, what's missing, and where to find what's missing.
- [ ] **3. The rewards.** Show the next reward and how many more items it needs.
- [ ] **4. Finish.** Make mine finds tappable, then add search and the README.

### 7b. Skull Cavern

**Where:** `mines.js`. The cavern has no lift and no last floor, so it needs its own way of moving around.

- [ ] **1. The facts.** Monsters, ores, chests, how to get in, and how floors get harder, from the [Skull Cavern](https://stardewvalleywiki.com/Skull_Cavern) page. Put them in a table here first.
  *Check:* get the table approved.
- [ ] **2. The plan.** Suggest how you'd move through it and which depths to show. Words and one sketch only.
- [ ] **3. One floor.** Build it and get the style approved.
- [ ] **4. The monsters.** Three or four to a commit, in our own style like the ones in the mines.
- [ ] **5. The rest.** Remaining floors, cards, the way in, search and the README. Check it doesn't slow the farm.

### 7c. Cooking

**Where:** `workshop.js` already works out what you can craft from your chests. Cooking is the same sum with other recipes.

- [ ] **1. The recipes.** Get them from the [Cooking](https://stardewvalleywiki.com/Cooking) page, in the same shape as `RECIPES`. Some take "any egg", "any milk" or "any fish".
  *Check:* pick ten at random and compare with the wiki.
- [ ] **2. The save.** Read which recipes you know.
  *Check:* compare with the game's own list.
- [ ] **3. The panel.** A Crafting and Cooking switch at the top of the panel. Keep the same four tabs.
- [ ] **4. What it's good for.** Energy, health, buffs and price.
- [ ] **5. Finish.** Search and the README.

### 7d. Artisan machines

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
