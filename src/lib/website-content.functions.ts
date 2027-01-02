import { createServerFn } from '@tanstack/react-start';
import { queryOptions } from '@tanstack/react-query';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { emptyPublicContent, type PublicWebsiteContent, type SiteImage } from './website-content';
import type { RoomPhoto, RoomType } from './hotel-facts';

export const getPublicWebsiteContent = createServerFn({method:'GET'}).handler(async ():Promise<PublicWebsiteContent>=>{
 try {
  const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
  const supabase=createClient<Database>(process.env['SUPABASE_URL']!,key,{
   auth:{persistSession:false},
   global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}},
  });
  const [roomsResult,photosResult,ratesResult,imagesResult,exchangeResult]=await Promise.all([
   supabase.from('room_types').select('*').eq('active',true).order('sort_order'),
   supabase.from('room_photos').select('*').order('sort_order'),
   supabase.from('seasonal_rates').select('*').eq('active',true).order('starts_on'),
   supabase.from('site_images').select('*').eq('active',true).order('sort_order'),
   supabase.from('exchange_rates').select('*').eq('currency','EUR').maybeSingle(),
  ]);
  const firstError=[roomsResult.error,photosResult.error,ratesResult.error,imagesResult.error,exchangeResult.error].find(Boolean);
  if(firstError)throw firstError;
  const paths=[...(photosResult.data??[]).map(p=>p.storage_path),...(imagesResult.data??[]).map(i=>i.storage_path)].filter((p):p is string=>Boolean(p));
  const signed=new Map<string,string>();
  if(paths.length){
   const {data,error}=await supabase.storage.from('website-images').createSignedUrls(paths,86400);
   if(error)throw error;
   for(const item of data??[])if(item.path&&item.signedUrl)signed.set(item.path,item.signedUrl);
  }
  const photoUrl=(row:{url:string;storage_path:string|null})=>row.storage_path?(signed.get(row.storage_path)??row.url):row.url;
  const rooms:RoomType[]=(roomsResult.data??[]).map(room=>({
   id:room.id,name:[room.name_en,room.name_fr,room.name_ar],description:[room.description_en,room.description_fr,room.description_ar],
   rateNote:[room.rate_note_en,room.rate_note_fr,room.rate_note_ar],defaultAdults:room.default_adults,source:room.source==='booking'?'booking':'fact-sheet',
   photos:(photosResult.data??[]).filter(photo=>photo.room_id===room.id).map((photo):RoomPhoto=>({id:photo.id,src:photoUrl(photo),alt:[photo.alt_en,photo.alt_fr,photo.alt_ar]})),
  }));
  const images:SiteImage[]=(imagesResult.data??[]).map(image=>({id:image.id,slot:image.slot,url:photoUrl(image),storagePath:image.storage_path,alt:[image.alt_en,image.alt_fr,image.alt_ar],sortOrder:image.sort_order,active:image.active}));
  // Staff notes on stop sales stay private.
  const {loadSettings}=await import('./settings.server');
  const saved=await loadSettings();
  const settings={...saved,stopSales:saved.stopSales.map(sale=>({...sale,note:''}))};
  return {ok:true,settings:{...settings,inventory:{}},rooms,images,eurRate:exchangeResult.data?Number(exchangeResult.data.tnd_per_unit):await (await import('./exchange.server')).automaticEurRate(),eurAutomatic:!exchangeResult.data,seasons:(ratesResult.data??[]).map(rate=>({
   id:rate.id,from:rate.starts_on,to:rate.ends_on,dp:rate.dp===null?null:Number(rate.dp),ais:Number(rate.ais),single:Number(rate.single_supplement),
   sea:Number(rate.sea_supplement),family:Number(rate.family_supplement),junior:Number(rate.junior_supplement),minimum:rate.minimum_nights,
  }))};
 } catch(error){console.error('Public website content unavailable',error);return emptyPublicContent;}
});

export const publicContentQueryOptions=queryOptions({queryKey:['public-website-content'],queryFn:()=>getPublicWebsiteContent(),staleTime:60_000});
