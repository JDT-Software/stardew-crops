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
const WATER={r:'river',l:'lake',o:'ocean'};
function planting({season,day}){ // crops whose last day to plant is within three days, soonest first
  const left=c=>{const [when,last]=c.last.split(' ');return c.season===season&&when===season?last-day:-1;};
  return API.crops.map(c=>[c,left(c)]).filter(([,n])=>n>=0&&n<=3).sort(([,a],[,b])=>a-b).map(([c,n])=>({group:'Last chance to plant',name:c.name,go:'crop',tag:['Last day today','Last day tomorrow'][n]||n+' days left',now:!n}));
}
function fish(save,{season},now){ // not caught yet and biting today: bundle fish first, then the ones with the fewest seasons to catch them in
  const F=window.Fishing;if(!F||!save.caught)return[];
  const s=SEASONS.indexOf(season),need=save.need||[],places=f=>Object.keys(f.waters).filter(w=>F.bites({...f,hours:null},{season:s,rain:!!save.rain},w)),bundle=f=>need.find(q=>q.id===f.id);
  const rank=f=>[bundle(f)?0:1,f.legend?1:0,/Night Market/.test(f.where)?0:new Set(Object.values(f.waters).join('')).size];
  return F.FISH.filter(f=>!save.caught.includes(f.id)&&places(f).length&&(!/Night Market/.test(f.where)||now&&now.name==='Night Market'))
    .map(f=>[f,rank(f)]).sort(([,a],[,b])=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]).slice(0,5).map(([f])=>{
      const at=places(f).filter(w=>WATER[w]),spot=/Night Market/.test(f.where)?'Night Market submarine':f.legend||!at.length?f.where:at.map(w=>WATER[w]).join(' or '),q=bundle(f);
      const hours=F.span(f).replace(/ ([AP])M/g,(_,x)=>x.toLowerCase()+'m');
      return{group:'Biting today, not caught yet',name:f.name,go:'fish',tag:q?q.bundle+' bundle':'',now:!!q,note:`${hours}. ${spot[0].toUpperCase()+spot.slice(1)}.`};});
}
function chest(save){
  const next=window.Mines&&save.deepest!=null&&window.Mines.TREASURE.find(t=>t.floor>save.deepest);
  const n=next?next.floor-save.deepest:0;
  return next?[{group:'Next mine chest',name:next.name,go:'chest',tag:'Floor '+next.floor,note:`${n} floor${n>1?'s':''} to go.`}]:[];
}
function list(save){ // what to show, in order: [{group, name, tag, now, note, go: what it is if you can fly to it, crops: loved ones}]. Empty without a save, or with one remembered from before it had the day as a number
  const season=save&&SEASONS.find(s=>s.toLowerCase()===save.season),out=[];if(!season||!save.date)return out;
  const today={season,day:save.date},next=after(today),now=festival(today);
  for(const [when,f] of[['Today',now],['Tomorrow',festival(next)]]){
    if(!f||when==='Tomorrow'&&f===now)continue; // it goes on for more than a day, and today's line already says so
    const days=f.to-f.from+1,part=days<2?'':when==='Today'?`, day ${today.day-f.from+1} of ${days}`:`, for ${days} days`;
    out.push({group:'Festivals',name:f.name,tag:when,now:when==='Today',note:`${f.hours}${part}. Shops are ${f.shops}.`});
  }
  for(const [when,b] of[['Today',birthday(today)],['Tomorrow',birthday(next)]])if(b){
    const loved=[...new Set(API.crops.filter(c=>c.love.split(', ').includes(b.name)).map(c=>c.name))];
    out.push({group:'Birthdays',name:b.name,go:'villager',tag:when,now:when==='Today',note:loved.length?'Loves':'',crops:loved});
  }
  return[...out,...planting(today),...fish(save,today,now),...chest(save)];
}
const birthdays=save=>{ // whose birthday it is today and tomorrow: [{name, when}]
  const season=save&&SEASONS.find(s=>s.toLowerCase()===save.season),today={season,day:save&&save.date};if(!season||!today.day)return[];
  return[['today',birthday(today)],['tomorrow',birthday(after(today))]].filter(([,b])=>b).map(([when,b])=>({name:b.name,when}));
};
const API=window.Today={birthdays,FESTIVALS,BIRTHDAYS,crops:[],list}; // index.html fills in crops: [{name, season, last, love}]
})();
