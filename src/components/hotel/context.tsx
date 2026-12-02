import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
export type Language = 'en' | 'fr' | 'ar';
export type Words = readonly [string,string,string];
const HotelContext = createContext<{language:Language;setLanguage:(v:Language)=>void;currency:'TND'|'EUR';setCurrency:(v:'TND'|'EUR')=>void;t:(v:Words)=>string}>({language:'en',setLanguage:()=>{},currency:'TND',setCurrency:()=>{},t:v=>v[0]});
export function HotelProvider({children}:{children:ReactNode}) {
 const [language,setLanguage]=useState<Language>('en'); const [currency,setCurrency]=useState<'TND'|'EUR'>('TND');
 useEffect(()=>{try {const l=localStorage.getItem('hotel-language');if(l==='en'||l==='fr'||l==='ar')setLanguage(l);const c=localStorage.getItem('hotel-currency');if(c==='TND'||c==='EUR')setCurrency(c);}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';try{localStorage.setItem('hotel-language',language);}catch{}},[language]);
 useEffect(()=>{try{localStorage.setItem('hotel-currency',currency);}catch{}},[currency]);
 const t=(v:Words)=>v[language==='en'?0:language==='fr'?1:2];
 return <HotelContext.Provider value={{language,setLanguage,currency,setCurrency,t}}>{children}</HotelContext.Provider>;
}
export const useHotel=()=>useContext(HotelContext);
