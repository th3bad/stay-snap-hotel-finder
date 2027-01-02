import type { Words } from '@/components/hotel/context';
import type { RoomType } from './hotel-facts';
import type { Season } from './seasonal-pricing';
import { defaultSettings, type HotelSettings } from './settings';
import type { Payment } from './accounting';

export type SiteImage = {
 id:string;slot:string;url:string;storagePath:string|null;alt:Words;sortOrder:number;active:boolean;
};
export type PublicWebsiteContent = {
 ok:boolean;rooms:RoomType[];seasons:Season[];images:SiteImage[];eurRate:number|null;eurAutomatic?:boolean;settings:HotelSettings;
};
export type AdminRoom = RoomType & {active:boolean;sortOrder:number};
export type AdminSeason = Season & {active:boolean};
export type AdminProfile = {id:string;displayName:string;jobTitle:string;phone:string;avatarUrl:string;avatarPath:string|null};
export type BookingRequest = {
 id:string;createdAt:string;arrival:string;departure:string;adults:number;childAges:number[];roomPreference:string;boardPreference:string;
 extras:string;promoCode:string;guestName:string;otherAdults?:string[];email:string;phone:string;country:string;language:string;displayCurrency:string;status:string;adminNotes:string;confirmed?:boolean;confirmedTotal?:number|null;emailError?:string|null;
};
export type ContactSubmission = {
 id:string;createdAt:string;kind:string;guestName:string;email:string;message:string;language:string;status:string;adminNotes:string;
};
export type ActivityEntry = {id:string;createdAt:string;action:string;entityType:string;entityId:string;summary:Record<string,string|number|boolean|null>};
export type AdminData = {
 rooms:AdminRoom[];seasons:AdminSeason[];images:SiteImage[];bookingRequests:BookingRequest[];contactSubmissions:ContactSubmission[];
 activity:ActivityEntry[];settings:HotelSettings;payments:Payment[];profile:AdminProfile|null;eurRate:number|null;effectiveEurRate:number|null;adminEmail:string;
};
export const emptyPublicContent:PublicWebsiteContent={ok:false,rooms:[],seasons:[],images:[],eurRate:null,settings:defaultSettings};
