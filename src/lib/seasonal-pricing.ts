import { roomNightPrice, type boardPlans } from './occupancy-pricing';
import { bestOffer, type Offer } from './settings';
export type Board = typeof boardPlans[number];
export type Season = {id:string;from:string;to:string;dp:number|null;ais:number;single:number;sea:number;family:number;junior:number;minimum:number};
// Approved public TARIF.pdf, memo 07/11/2026. No exchange rate is implied.
export const seasons: Season[] = [
 ['2026-11-07','2026-12-10',108,138,70,20,70,100,1],
 ['2026-12-11','2027-01-02',115,145,70,30,80,150,2],
 ['2027-01-03','2027-01-31',108,138,70,20,70,100,1],
 ['2027-02-01','2027-02-28',108,138,70,20,70,100,1],
 ['2027-03-01','2027-03-07',115,145,70,20,70,100,1],
 ['2027-03-08','2027-03-31',115,145,70,30,80,100,1],
 ['2027-04-01','2027-04-29',125,155,80,30,80,100,1],
 ['2027-04-30','2027-05-13',null,164,80,30,90,150,1],
 ['2027-05-14','2027-05-31',null,177,80,30,90,150,1],
 ['2027-06-01','2027-06-09',null,269,130,40,100,150,3],
 ['2027-06-10','2027-06-30',null,269,130,40,100,150,3],
 ['2027-07-01','2027-07-17',null,393,180,50,160,200,3],
 ['2027-07-18','2027-07-24',null,393,180,50,160,200,3],
 ['2027-07-25','2027-08-23',null,393,180,50,160,200,5],
 ['2027-08-24','2027-08-31',null,328,160,50,160,200,5],
 ['2027-09-01','2027-09-19',null,328,160,50,160,200,5],
 ['2027-09-20','2027-09-30',null,254,120,40,100,150,3],
 ['2027-10-01','2027-10-16',null,215,100,30,90,150,1],
 ['2027-10-17','2027-10-31',null,202,100,30,90,150,1],
].map(([from,to,dp,ais,single,sea,family,junior,minimum])=>({id:`season-${String(from)}`,from:String(from),to:String(to),dp:dp===null?null:Number(dp),ais:Number(ais),single:Number(single),sea:Number(sea),family:Number(family),junior:Number(junior),minimum:Number(minimum)}));
export function seasonFor(date:string,rateSeasons:Season[]=seasons) { return rateSeasons.find(s=>date>=s.from&&date<=s.to); }
export function stayEstimate(arrival:string,departure:string,adults:number,children:number,room:string,board:Board,rateSeasons:Season[]=seasons,offers:Offer[]=[],bookedOn=new Date().toISOString().slice(0,10)) {
 const start=Date.parse(arrival+'T00:00:00Z'); const end=Date.parse(departure+'T00:00:00Z');
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||end-start>366*86400000)return null;
 const nights=(end-start)/86400000;let total=0;let minimum=1;let firstRate:number|null=null;let discount=0;let offer:Offer|undefined;
 for(let day=start;day<end;day+=86400000){const season=seasonFor(new Date(day).toISOString().slice(0,10),rateSeasons);if(!season)return null;const base=board==='DP'?season.dp:season.ais;if(base===null)return {reason:'board' as const};minimum=Math.max(minimum,season.minimum);firstRate??=base;
 // Infant, family and unclear view-supplement interactions require a hotel quotation.
 const knownRooms=['single-garden','single-sea','garden','sea','triple-garden','triple-view','family-standard','family-superior','accessible','junior'];
 const wrongOccupancy=(['single-garden','single-sea'].includes(room)&&adults!==1)||(['sea','accessible'].includes(room)&&adults>2)||room==='triple-garden'&&adults!==3||room==='junior'&&adults!==2;
 const quoteOnly=['triple-view','family-standard','family-superior'].includes(room);
 if(children>0||adults<1||adults>3||!knownRooms.includes(room)||wrongOccupancy||quoteOnly)return {reason:'occupancy' as const,base,minimum};
 const price=roomNightPrice(base,adults as 1|2|3,season.single);if(price===null)return null;
 // The percentage applies to the demi-double or single price, never to view or suite supplements.
 const applied=bestOffer(offers,{night:new Date(day).toISOString().slice(0,10),room,board,nights,bookedOn});
 if(applied){const off=price*applied.percent/100;discount+=off;total-=off;offer??=applied;}
 total+=price+adults*(['sea','single-sea'].includes(room)?season.sea:room==='junior'?season.junior:0);
 }
 return {total:Math.round(total*1000)/1000,discount:Math.round(discount*1000)/1000,offer,base:firstRate,minimum,nights,minimumMet:nights>=minimum};
}