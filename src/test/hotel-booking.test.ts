import { describe, expect, it } from 'vitest';
import { adultPersonNights, bookingSchema, euroEstimate, rateCurrency } from '@/lib/booking-schema';
import { boardPlans, roomNightPrice } from '@/lib/occupancy-pricing';
describe('Hotel booking rules',()=>{
 it('counts two adults for seven nights as 14 adult person nights',()=>{expect(adultPersonNights('2026-11-30','2026-12-07',2)).toBe(14);});
 it('keeps the pricing base in TND',()=>{expect(rateCurrency).toBe('TND');});
 it('does not generate EUR estimates without a hotel-approved exchange rate',()=>{expect(euroEstimate(100,null)).toBeNull();});
 // 100 is a synthetic test base, not a public hotel rate.
 it('charges both adults the demi-double base for shared double occupancy',()=>{expect(roomNightPrice(100,2)).toBe(200);});
 it('adds the single supplement to the demi-double base for single occupancy',()=>{expect(roomNightPrice(100,1,20)).toBe(120);});
 it('leaves single occupancy unpriced without a supplied supplement',()=>{expect(roomNightPrice(100,1)).toBeNull();});
 it('reduces the third adult demi-double price by 30 percent',()=>{expect(roomNightPrice(100,3)).toBe(270);});
 it('offers only DP and All Inclusive Soft',()=>{expect([...boardPlans]).toEqual(['DP','ALL_INCLUSIVE_SOFT']);});
 it('rejects reversed stay dates',()=>{expect(bookingSchema.safeParse({id:'a42cebe9-dbf5-4f36-ae62-7887bc6f1b76',arrival:'2099-12-07',departure:'2099-12-01',adults:2,child_ages:[],room_preference:'',board_preference:'DP',extras:'',promo_code:'',guest_name:'Test',email:'test@example.com',phone:'',country:'',language:'en',display_currency:'TND',consent:true}).success).toBe(false);});
});
