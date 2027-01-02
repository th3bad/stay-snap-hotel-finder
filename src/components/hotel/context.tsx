import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { roomTypes as fallbackRooms, type RoomType } from '@/lib/hotel-facts';
import { seasons as fallbackSeasons, type Season } from '@/lib/seasonal-pricing';
import { emptyPublicContent, type PublicWebsiteContent, type SiteImage } from '@/lib/website-content';
import { defaultSettings, type HotelSettings } from '@/lib/settings';
export type Language = 'en' | 'fr' | 'ar';
export type Words = readonly [string,string,string];
type HotelContextValue={language:Language;setLanguage:(v:Language)=>void;currency:'TND'|'EUR';setCurrency:(v:'TND'|'EUR')=>void;t:(v:Words)=>string;rooms:RoomType[];seasons:Season[];images:SiteImage[];eurRate:number|null;eurAutomatic?:boolean;liveContent:boolean;settings:HotelSettings};
const HotelContext=createContext<HotelContextValue>({language:'en',setLanguage:()=>{},currency:'TND',setCurrency:()=>{},t:v=>v[0],rooms:fallbackRooms,seasons:fallbackSeasons,images:[],eurRate:null,eurAutomatic:false,liveContent:false,settings:defaultSettings});
export function HotelProvider({children,content=emptyPublicContent}:{children:ReactNode;content?:PublicWebsiteContent}) {
 const [language,setLanguage]=useState<Language>('en'); const [currency,setCurrency]=useState<'TND'|'EUR'>('TND');
 useEffect(()=>{try {const l=localStorage.getItem('hotel-language');if(l==='en'||l==='fr'||l==='ar')setLanguage(l);const c=localStorage.getItem('hotel-currency');if(c==='TND'||c==='EUR')setCurrency(c);}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';try{localStorage.setItem('hotel-language',language);}catch{}},[language]);
 useEffect(()=>{try{localStorage.setItem('hotel-currency',currency);}catch{}},[currency]);
 const t=(v:Words)=>v[language==='en'?0:language==='fr'?1:2];
 return <HotelContext.Provider value={{eurAutomatic:content.ok&&Boolean(content.eurAutomatic),language,setLanguage,currency,setCurrency,t,rooms:content.ok?content.rooms:fallbackRooms,seasons:content.ok?content.seasons:fallbackSeasons,images:content.images,eurRate:content.eurRate,liveContent:content.ok,settings:content.settings}}>{children}</HotelContext.Provider>;
}
export const useHotel=()=>useContext(HotelContext);
