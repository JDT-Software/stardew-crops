// The villagers: what they love and where to find them. Everything comes from each one's own page on the Stardew Valley Wiki.
// Birthdays are kept in today.js, so the Today board and these cards can't disagree
(()=>{
// loved by nearly everyone, from the wiki's Friendship page. Anyone who hates one has it in `hates`
const EVERYONE=['Golden Pumpkin','Magic Rock Candy','Pearl','Prismatic Shard','Rabbit’s Foot','Stardrop Tea'];
const COLOR={Spring:'#bfe594',Summer:'#ffd76a',Fall:'#ffb98a',Winter:'#b9dcf2'}; // by the season of their birthday
// name | where they live | can marry | loves, on top of the ones above | hates, of the ones above | where they usually are
const PEOPLE=`Kent|1 Willow Lane|no|Fiddlehead Risotto; Roasted Hazelnuts||At home, or under one of the trees near it. He’s away in the army until spring of year 2.
Lewis|Mayor’s Manor|no|Autumn’s Bounty; Glazed Yams; Green Tea; Hot Pepper; Vegetable Medley||Gardening outside the manor from 10am, then in the town square. By the notice board at Pierre’s from 2pm to 4pm.
Vincent|1 Willow Lane|no|Cranberry Candy; Frog Egg; Ginger Ale; Grape; Pink Cake; Snail||In the town square from 2pm to 5pm. On Tuesday, Wednesday and Friday, taught by Penny at the museum. Often at the beach in summer, and at home in the rain.
Haley|2 Willow Lane|yes|Coconut; Fruit Salad; Pink Cake; Sunflower|Prismatic Shard|By the fountain west of the Community Center from about noon to 4:30pm. At home in the rain.
Pam|Trailer|no|Beer; Cactus Fruit; Glazed Yams; Mead; Pale Ale; Parsnip; Parsnip Soup; Piña Colada||At home until noon, at JojaMart until 4pm, then in the saloon every evening. Once the bus runs again, she looks after the bus stop.
Shane|Marnie’s Ranch|yes|Beer; Hot Pepper; Pepper Poppers; Pizza||At work in JojaMart on weekdays from 9am to 5pm, until the Community Center is finished. In the saloon most evenings.
Pierre|Pierre’s General Store|no|Fried Calamari; Price Catalogue||Running his store from 9am to 5pm. It’s closed on Wednesday until the Community Center is finished. In the saloon on Friday evening.
Emily|2 Willow Lane|yes|Amethyst; Aquamarine; Cloth; Emerald; Jade; Parrot Egg; Ruby; Survival Burger; Topaz; Wool||Working at the saloon most evenings, from about 4pm. On Tuesday, at the exercise class at Pierre’s.
Jas|Marnie’s Ranch|no|Ancient Doll; Fairy Box; Fairy Rose; Pink Cake; Plum Pudding; Strange Doll (green); Strange Doll (yellow)||Jumping rope by the big tree west of the ranch from 11am to 3pm. On Tuesday, Wednesday and Friday, taught by Penny at the museum.
Gus|The Stardrop Saloon|no|Diamond; Escargot; Fish Taco; Orange; Tropical Curry||Behind the bar of the saloon from noon to midnight.
Maru|24 Mountain Road|yes|Battery Pack; Cauliflower; Cheese Cauliflower; Diamond; Dwarf Gadget; Gold Bar; Iridium Bar; Miner’s Treat; Pepper Poppers; Radioactive Bar; Rhubarb Pie; Strawberry||In the lab at home in the morning, then on the bench east of the Community Center from 3pm to 6pm. Some days she works at the clinic.
Alex|1 River Road|yes|Complete Breakfast; Jack Be Nimble, Jack Be Thick; Salmon Dinner||By the tree next to his house in spring and fall. In summer, on the beach in the morning, then at the ice cream stand by the museum.
Sam|1 Willow Lane|yes|Cactus Fruit; Maple Bar; Pizza; Tigerseye||Playing guitar in his room until about 1:40pm, then in town by the river. At work on Monday and Wednesday, and playing pool in the saloon on weekends.
Demetrius|24 Mountain Road|no|Bean Hotpot; Ice Cream; Rice Pudding; Strawberry||In the lab at home until 2:30pm, then by the cliff southeast of the house until 7pm.
Dwarf|Eastern Cave|no|Amethyst; Aquamarine; Emerald; Jade; Lava Eel; Lemon Stone; Omni Geode; Ruby; Topaz||In the Mines, behind a rock just inside the entrance. A steel pickaxe or a bomb breaks it.
Willy|Fish Shop|no|Catfish; Diamond; Gold Bar; Iridium Bar; Jewels Of The Sea; Mead; Octopus; Pumpkin; Sea Cucumber; Sturgeon; The Art O’ Crabbing||In the fish shop on the beach from 9am to 5pm, and fishing outside it before and after. Closed on Saturday in good weather.
Leo|Hut, then a treehouse|no|Duck Feather; Mango; Ostrich Egg; Parrot Egg; Poi||On Ginger Island: by the hut in the morning, at the docks from noon, and west of the volcano from 3pm. At six hearts he moves to a treehouse on the mountain.
Penny|Trailer|yes|All books; Diamond; Emerald; Melon; Poppy; Poppyseed Muffin; Red Plate; Roots Platter; Sandfish; Tom Kha Soup|Rabbit’s Foot|In town reading, or cleaning up at the trailer. On Tuesday, Wednesday and Friday, teaching Jas and Vincent at the museum. On Saturday, at the playground with them. In the rain, at home or the museum.`.split('\n').map(l=>{
  const [name,home,marry,loves,hates,where]=l.split('|'),born=Today.BIRTHDAYS.find(b=>b.name===name);
  return{name,home,born,color:COLOR[born.season],marry:marry==='yes',loves:loves.split('; '),hates:hates?hates.split('; '):[],where};
});
window.Villagers={PEOPLE,EVERYONE,find:name=>PEOPLE.find(p=>p.name===name)};
})();
