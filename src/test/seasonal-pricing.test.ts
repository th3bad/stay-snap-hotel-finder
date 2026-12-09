import { describe, expect, it } from 'vitest';
import { seasons, seasonFor, stayEstimate } from '@/lib/seasonal-pricing';

describe('Approved TARIF.pdf seasonal rates',()=>{
 const rows = [
 ['2026-11-07',108,138,70,20,70,100,1],['2026-12-11',115,145,70,30,80,150,2],
 ['2027-01-03',108,138,70,20,70,100,1],['2027-02-01',108,138,70,20,70,100,1],
 ['2027-03-01',115,145,70,20,70,100,1],['2027-03-08',115,145,70,30,80,100,1],
 ['2027-04-01',125,155,80,30,80,100,1],['2027-04-30',null,164,80,30,90,150,1],
 ['2027-05-14',null,177,80,30,90,150,1],['2027-06-01',null,269,130,40,100,150,3],
 ['2027-06-10',null,269,130,40,100,150,3],['2027-07-01',null,393,180,50,160,200,3],
 ['2027-07-18',null,393,180,50,160,200,3],['2027-07-25',null,393,180,50,160,200,5],
 ['2027-08-24',null,328,160,50,160,200,5],['2027-09-01',null,328,160,50,160,200,5],
 ['2027-09-20',null,254,120,40,100,150,3],['2027-10-01',null,215,100,30,90,150,1],
 ['2027-10-17',null,202,100,30,90,150,1],
 ] as const;
 it.each(rows)('uses the supplied rates and minimum for %s',(date,dp,ais,single,sea,family,junior,minimum)=>{
 expect(seasonFor(date)).toMatchObject({dp,ais,single,sea,family,junior,minimum});
 });
 it('has no gaps or overlaps across the approved validity period',()=>{for(let day=Date.parse('2026-11-07');day<=Date.parse('2027-10-31');day+=86400000){const date=new Date(day).toISOString().slice(0,10);expect(seasons.filter(s=>date>=s.from&&date<=s.to)).toHaveLength(1);}});
 it('charges two DP adult bases at 108 for seven nights',()=>{expect(stayEstimate('2027-01-03','2027-01-10',2,0,'garden','DP')).toMatchObject({total:1512,nights:7});});
 it('adds the supplied 70 TND single supplement',()=>{expect(stayEstimate('2027-01-03','2027-01-04',1,0,'garden','DP')).toMatchObject({total:178});});
 it('reduces the third adult base by 30 percent in the Booking.com triple garden room',()=>{expect(stayEstimate('2027-01-03','2027-01-04',3,0,'triple-garden','DP')).toMatchObject({total:291.6});});
 it('prices the Booking.com single garden room with its single supplement',()=>{expect(stayEstimate('2027-01-03','2027-01-04',1,0,'single-garden','DP')).toMatchObject({total:178});});
 it('prices the Booking.com single sea room with both supplements',()=>{expect(stayEstimate('2027-01-03','2027-01-04',1,0,'single-sea','DP')).toMatchObject({total:198});});
 it('requires the hotel to resolve the unspecified triple view supplement',()=>{expect(stayEstimate('2027-01-03','2027-01-04',3,0,'triple-view','DP')).toMatchObject({reason:'occupancy'});});
 it('prices each occupied night across a season boundary, excluding departure',()=>{expect(stayEstimate('2026-12-10','2026-12-12',2,0,'garden','DP')).toMatchObject({total:446,minimum:2,minimumMet:true});});
 it('does not price unavailable summer DP',()=>{expect(stayEstimate('2027-04-30','2027-05-02',2,0,'garden','DP')).toEqual({reason:'board'});});
 it('shows the five-night minimum from 25 July',()=>{expect(stayEstimate('2027-07-25','2027-07-28',2,0,'garden','ALL_INCLUSIVE_SOFT')).toMatchObject({minimum:5,minimumMet:false,total:2358});});
 it('adds the per-person sea-side supplement for two adults',()=>{expect(stayEstimate('2027-01-03','2027-01-04',2,0,'sea','DP')).toMatchObject({total:256});});
 it('adds the per-person junior suite supplement for two adults',()=>{expect(stayEstimate('2027-01-03','2027-01-04',2,0,'junior','DP')).toMatchObject({total:416});});
 it('does not invent family or infant quote rules',()=>{expect(stayEstimate('2027-01-03','2027-01-04',2,1,'family-standard','DP')).toMatchObject({reason:'occupancy'});});
 it('does not combine third-adult discounts with unclear sea-side supplements',()=>{expect(stayEstimate('2027-01-03','2027-01-04',3,0,'sea','DP')).toMatchObject({reason:'occupancy'});});
 it('does not extend rates beyond 31 October',()=>{expect(stayEstimate('2027-10-31','2027-11-02',2,0,'garden','ALL_INCLUSIVE_SOFT')).toBeNull();});
 it('does not use the table start before memo validity',()=>{expect(seasonFor('2026-11-06')).toBeUndefined();});
});