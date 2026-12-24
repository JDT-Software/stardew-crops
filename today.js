// The Today board: what matters today in your save. Dates and hours come from the Stardew Valley Wiki's Calendar and Festivals pages.
(()=>{
const SEASONS=['Spring','Summer','Fall','Winter'],LAST=28; // every season has 28 days
// season | first day | last day | festival | hours | shops
const FESTIVALS=`Spring|13|13|Egg Festival|9am to 2pm|shut
Spring|15|17|Desert Festival|10am to 2am|open
Spring|24|24|Flower Dance|9am to 2pm|shut
Summer|11|11|Luau|9am to 2pm|shut
Summer|20|21|Trout Derby|6:10am to 2am|open
Summer|28|28|Dance of the Moonlight Jellies|10pm to 12am|open in the day
Fall|16|16|Stardew Valley Fair|9am to 3pm|shut
Fall|27|27|Spirit’s Eve|10pm to 11:50pm|open in the day
Winter|8|8|Festival of Ice|9am to 2pm|shut
Winter|12|13|SquidFest|6:10am to 2am|open
Winter|15|17|Night Market|5pm to 2am|open
Winter|25|25|Feast of the Winter Star|9am to 2pm|shut`.split('\n').map(l=>{const [season,from,to,name,hours,shops]=l.split('|');return{season,from:+from,to:+to,name,hours,shops};});
// season | day and villager
const BIRTHDAYS=`Spring|4 Kent, 7 Lewis, 10 Vincent, 14 Haley, 18 Pam, 20 Shane, 26 Pierre, 27 Emily
Summer|4 Jas, 8 Gus, 10 Maru, 13 Alex, 17 Sam, 19 Demetrius, 22 Dwarf, 24 Willy, 26 Leo
Fall|2 Penny, 5 Elliott, 11 Jodi, 13 Abigail, 15 Sandy, 18 Marnie, 21 Robin, 24 George
Winter|1 Krobus, 3 Linus, 7 Caroline, 10 Sebastian, 14 Harvey, 17 Wizard, 20 Evelyn, 23 Leah, 26 Clint`.split('\n').flatMap(l=>{const [season,list]=l.split('|');return list.split(', ').map(b=>({season,day:parseInt(b),name:b.replace(/^\d+ /,'')}));});

const after=({season,day})=>day<LAST?{season,day:day+1}:{season:SEASONS[(SEASONS.indexOf(season)+1)%4],day:1};
const festival=({season,day})=>FESTIVALS.find(f=>f.season===season&&f.from<=day&&day<=f.to);
const birthday=({season,day})=>BIRTHDAYS.find(b=>b.season===season&&b.day===day);
function lines(save){ // a plain list of sentences. Empty without a save, or with one remembered from before it had the day as a number
  const season=save&&SEASONS.find(s=>s.toLowerCase()===save.season),out=[];if(!season||!save.date)return out;
  const today={season,day:save.date},next=after(today),now=festival(today);
  for(const [when,f] of[['Today',now],['Tomorrow',festival(next)]]){
    if(!f||when==='Tomorrow'&&f===now)continue; // it goes on for more than a day, and today's line already says so
    const days=f.to-f.from+1,part=days<2?'':when==='Today'?`, day ${today.day-f.from+1} of ${days}`:`, for ${days} days`;
    out.push(`${when}: ${f.name}, ${f.hours}${part}. Shops are ${f.shops}.`);
  }
  for(const [when,b] of[['Today',birthday(today)],['Tomorrow',birthday(next)]])if(b)out.push(`${when}: ${b.name}’s birthday.`);
  return out;
}
window.Today={FESTIVALS,BIRTHDAYS,lines};
})();
