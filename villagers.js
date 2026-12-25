// The villagers: who they are, what they love and where to find them. Everything comes from each one's own page on the Stardew Valley Wiki.
// Birthdays are kept in today.js, so the Today board and these cards can't disagree
(()=>{
// loved by nearly everyone, from the wiki's Friendship page. Anyone who hates one has it in `hates`
const EVERYONE=['Golden Pumpkin','Magic Rock Candy','Pearl','Prismatic Shard','Rabbit’s Foot','Stardrop Tea'];
// name | colour | address | can marry | family | loves, on top of the ones above | hates, of the ones above | where they usually are
const PEOPLE=`Penny|#ffb98a|Trailer|yes|Pam (mother)|All books, Diamond, Emerald, Melon, Poppy, Poppyseed Muffin, Red Plate, Roots Platter, Sandfish, Tom Kha Soup|Rabbit’s Foot|In town reading, or cleaning up at the trailer. On Tuesday, Wednesday and Friday, teaching Jas and Vincent at the museum. On Saturday, at the playground with them. In the rain, at home or the museum.`.split('\n').map(l=>{
  const [name,color,address,marry,family,loves,hates,where]=l.split('|');
  return{name,color,address,marry:marry==='yes',family,loves:loves.split(', '),hates:hates?hates.split(', '):[],where};
});
window.Villagers={PEOPLE,EVERYONE,find:name=>PEOPLE.find(p=>p.name===name)};
})();
