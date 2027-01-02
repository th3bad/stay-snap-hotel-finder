import { createServerFn } from '@tanstack/react-start';
import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { assertAdmin, recordActivity } from './admin.server';
import { requestStatuses } from './request-status';
import { settingsSchema } from './settings';
import { paymentMethods } from './accounting';
import { boardPlans } from './occupancy-pricing';
import type { Json } from '@/integrations/supabase/types';
import type { AdminData, SiteImage } from './website-content';
import type { RoomPhoto } from './hotel-facts';

const words=z.object({en:z.string().trim().min(1).max(2500),fr:z.string().trim().min(1).max(2500),ar:z.string().trim().min(1).max(2500)});
const roomSchema=z.object({id:z.string().regex(/^[a-z0-9-]+$/),name:words,description:words,rateNote:words,defaultAdults:z.number().int().min(1).max(3),source:z.enum(['booking','fact-sheet']),sortOrder:z.number().int().min(0).max(10000),active:z.boolean()});
const seasonSchema=z.object({id:z.string().uuid().nullable(),from:z.string().date(),to:z.string().date(),dp:z.number().min(0).max(100000).nullable(),ais:z.number().min(0).max(100000),single:z.number().min(0).max(100000),sea:z.number().min(0).max(100000),family:z.number().min(0).max(100000),junior:z.number().min(0).max(100000),minimum:z.number().int().min(1).max(30),active:z.boolean()}).refine(value=>value.to>=value.from,{message:'End date must not be before start date'});
const imageSchema=z.object({id:z.string().uuid(),alt:words,sortOrder:z.number().int().min(0).max(10000),active:z.boolean()});
const photoSchema=z.object({id:z.string().uuid(),alt:words,sortOrder:z.number().int().min(0).max(10000)});
const requestSchema=z.object({kind:z.enum(['booking','contact']),id:z.string().uuid(),status:z.enum(requestStatuses),adminNotes:z.string().max(5000)});
const profileSchema=z.object({displayName:z.string().trim().min(1).max(120),jobTitle:z.string().trim().max(120),phone:z.string().trim().max(50)});
const uploadSchema=z.object({target:z.enum(['site','room','profile']),targetId:z.string().max(100),slot:z.string().regex(/^[a-z0-9-]+$/).max(60),fileType:z.enum(['image/jpeg','image/png','image/webp']),base64:z.string().min(10).max(12_000_000),alt:words,sortOrder:z.number().int().min(0).max(10000),active:z.boolean()});

export const getAdminData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}):Promise<AdminData>=>{
 await assertAdmin(context.supabase,context.userId);
 const [roomsResult,photosResult,ratesResult,imagesResult,bookingsResult,contactsResult,activityResult,profileResult,exchangeResult]=await Promise.all([
  context.supabase.from('room_types').select('*').order('sort_order'),context.supabase.from('room_photos').select('*').order('sort_order'),
  context.supabase.from('seasonal_rates').select('*').order('starts_on'),context.supabase.from('site_images').select('*').order('sort_order'),
  context.supabase.from('booking_requests').select('*').order('created_at',{ascending:false}).limit(1000),context.supabase.from('contact_submissions').select('*').order('created_at',{ascending:false}).limit(200),
  context.supabase.from('admin_activity').select('*').order('created_at',{ascending:false}).limit(100),context.supabase.from('profiles').select('*').eq('id',context.userId).maybeSingle(),
  context.supabase.from('exchange_rates').select('*').eq('currency','EUR').maybeSingle(),
 ]);
 const eventsResult=await context.supabase.from('admin_activity').select('entity_id,action,summary').eq('entity_type','booking_requests').in('action',['confirmed','email_failed','guest_names']).order('created_at',{ascending:false}).limit(1000);if(eventsResult.error)throw eventsResult.error;
 // Newest first: the first confirmation holds the agreed total, the first event says whether email still fails.
 const confirmed=new Map<string,number|null>();const emailErrors=new Map<string,string|null>();
 const companions=new Map<string,string[]>();
 for(const event of eventsResult.data??[]){if(event.action==='guest_names'){companions.set(event.entity_id,((event.summary??{}) as {names?:string[]}).names??[]);continue;}const summary=(event.summary??{}) as {totalTnd?:number;reason?:string;emailed?:boolean};if(event.action==='confirmed'&&!confirmed.has(event.entity_id))confirmed.set(event.entity_id,summary.totalTnd??null);if(!emailErrors.has(event.entity_id))emailErrors.set(event.entity_id,event.action==='email_failed'?(summary.reason??'unknown reason'):summary.emailed===false?(emailErrors.get(event.entity_id)??null):null);}
 const {loadSettings,loadPayments}=await import('./settings.server');
 const [settings,payments]=await Promise.all([loadSettings(context.supabase),loadPayments(context.supabase)]);
 const error=[roomsResult.error,photosResult.error,ratesResult.error,imagesResult.error,bookingsResult.error,contactsResult.error,activityResult.error,profileResult.error,exchangeResult.error].find(Boolean);if(error)throw error;
 const paths=[...(photosResult.data??[]).map(p=>p.storage_path),...(imagesResult.data??[]).map(i=>i.storage_path),profileResult.data?.avatar_path].filter((p):p is string=>Boolean(p));
 const signed=new Map<string,string>();if(paths.length){const {data,error:signError}=await context.supabase.storage.from('website-images').createSignedUrls(paths,86400);if(signError)throw signError;for(const item of data??[])if(item.path&&item.signedUrl)signed.set(item.path,item.signedUrl);}
 const url=(row:{url:string;storage_path:string|null})=>row.storage_path?(signed.get(row.storage_path)??row.url):row.url;
 const images:SiteImage[]=(imagesResult.data??[]).map(image=>({id:image.id,slot:image.slot,url:url(image),storagePath:image.storage_path,alt:[image.alt_en,image.alt_fr,image.alt_ar],sortOrder:image.sort_order,active:image.active}));
 return {
  rooms:(roomsResult.data??[]).map(room=>({id:room.id,name:[room.name_en,room.name_fr,room.name_ar],description:[room.description_en,room.description_fr,room.description_ar],rateNote:[room.rate_note_en,room.rate_note_fr,room.rate_note_ar],defaultAdults:room.default_adults,source:room.source==='booking'?'booking':'fact-sheet',sortOrder:room.sort_order,active:room.active,photos:(photosResult.data??[]).filter(photo=>photo.room_id===room.id).map((photo):RoomPhoto=>({id:photo.id,src:url(photo),alt:[photo.alt_en,photo.alt_fr,photo.alt_ar]}))})),
  seasons:(ratesResult.data??[]).map(rate=>({id:rate.id,from:rate.starts_on,to:rate.ends_on,dp:rate.dp===null?null:Number(rate.dp),ais:Number(rate.ais),single:Number(rate.single_supplement),sea:Number(rate.sea_supplement),family:Number(rate.family_supplement),junior:Number(rate.junior_supplement),minimum:rate.minimum_nights,active:rate.active})),images,
  bookingRequests:(bookingsResult.data??[]).map(row=>({id:row.id,createdAt:row.created_at,arrival:row.arrival,departure:row.departure,adults:row.adults,childAges:row.child_ages,roomPreference:row.room_preference,boardPreference:row.board_preference,extras:row.extras,promoCode:row.promo_code,guestName:row.guest_name,otherAdults:companions.get(row.id)??[],email:row.email,phone:row.phone,country:row.country,language:row.language,displayCurrency:row.display_currency,status:row.status,adminNotes:row.admin_notes,confirmed:confirmed.has(row.id),confirmedTotal:confirmed.get(row.id)??null,emailError:emailErrors.get(row.id)??null})),
  contactSubmissions:(contactsResult.data??[]).map(row=>({id:row.id,createdAt:row.created_at,kind:row.kind,guestName:row.guest_name,email:row.email,message:row.message,language:row.language,status:row.status,adminNotes:row.admin_notes})),
  activity:(activityResult.data??[]).map(row=>({id:row.id,createdAt:row.created_at,action:row.action,entityType:row.entity_type,entityId:row.entity_id,summary:row.action!=='settings_saved'&&typeof row.summary==='object'&&row.summary!==null&&!Array.isArray(row.summary)?row.summary as Record<string,string|number|boolean|null>:{}})),
  profile:profileResult.data?{id:profileResult.data.id,displayName:profileResult.data.display_name,jobTitle:profileResult.data.job_title,phone:profileResult.data.phone,avatarUrl:profileResult.data.avatar_path?(signed.get(profileResult.data.avatar_path)??profileResult.data.avatar_url):profileResult.data.avatar_url,avatarPath:profileResult.data.avatar_path}:null,
  settings,payments,eurRate:exchangeResult.data?Number(exchangeResult.data.tnd_per_unit):null,effectiveEurRate:exchangeResult.data?Number(exchangeResult.data.tnd_per_unit):await (await import('./exchange.server')).automaticEurRate(),adminEmail:typeof context.claims.email==='string'?context.claims.email:'',
 };
});

export const saveRoom=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>roomSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('room_types').upsert({id:data.id,name_en:data.name.en,name_fr:data.name.fr,name_ar:data.name.ar,description_en:data.description.en,description_fr:data.description.fr,description_ar:data.description.ar,rate_note_en:data.rateNote.en,rate_note_fr:data.rateNote.fr,rate_note_ar:data.rateNote.ar,default_adults:data.defaultAdults,source:data.source,sort_order:data.sortOrder,active:data.active});if(error)throw error;await recordActivity(context.supabase,context.userId,'saved','room',data.id,{name:data.name.en});return {ok:true};
});
export const saveSeason=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>seasonSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const row={starts_on:data.from,ends_on:data.to,dp:data.dp,ais:data.ais,single_supplement:data.single,sea_supplement:data.sea,family_supplement:data.family,junior_supplement:data.junior,minimum_nights:data.minimum,active:data.active};const query=data.id?context.supabase.from('seasonal_rates').update(row).eq('id',data.id):context.supabase.from('seasonal_rates').insert(row);const {error}=await query;if(error)throw new Error(error.message.includes('overlap')?'Active seasonal dates cannot overlap.':error.message);await recordActivity(context.supabase,context.userId,'saved','season',data.id??data.from,{from:data.from,to:data.to});return {ok:true};
});
export const saveSiteImage=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>imageSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('site_images').update({alt_en:data.alt.en,alt_fr:data.alt.fr,alt_ar:data.alt.ar,sort_order:data.sortOrder,active:data.active}).eq('id',data.id);if(error)throw error;await recordActivity(context.supabase,context.userId,'updated','site_image',data.id);return {ok:true};
});
export const saveRoomPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>photoSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('room_photos').update({alt_en:data.alt.en,alt_fr:data.alt.fr,alt_ar:data.alt.ar,sort_order:data.sortOrder}).eq('id',data.id);if(error)throw error;await recordActivity(context.supabase,context.userId,'updated','room_photo',data.id);return {ok:true};
});
export const saveRequestStatus=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>requestSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const table=data.kind==='booking'?'booking_requests':'contact_submissions';const {error}=await context.supabase.from(table).update({status:data.status,admin_notes:data.adminNotes}).eq('id',data.id);if(error)throw error;await recordActivity(context.supabase,context.userId,'updated',table,data.id,{status:data.status});return {ok:true};
});
export const saveProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>profileSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('profiles').update({display_name:data.displayName,job_title:data.jobTitle,phone:data.phone}).eq('id',context.userId);if(error)throw error;await recordActivity(context.supabase,context.userId,'updated','profile',context.userId);return {ok:true};
});
export const saveExchangeRate=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({tndPerUnit:z.number().positive().max(100000)}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('exchange_rates').upsert({currency:'EUR',tnd_per_unit:data.tndPerUnit});if(error)throw error;await recordActivity(context.supabase,context.userId,'updated','exchange_rate','EUR',{tndPerUnit:data.tndPerUnit});return {ok:true};
});
export const clearExchangeRate=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context})=>{
 await assertAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('exchange_rates').delete().eq('currency','EUR');if(error)throw error;await recordActivity(context.supabase,context.userId,'deleted','exchange_rate','EUR',{});return {ok:true};
});
export const confirmBooking=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid(),totalTnd:z.number().positive().max(1_000_000),note:z.string().trim().max(1000),sendEmail:z.boolean()}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);
 const {data:row,error}=await context.supabase.from('booking_requests').select('*').eq('id',data.id).single();if(error)throw error;
 if(data.sendEmail){
 const [{toEmailBooking},{bookingEmail},{sendEmail}]=await Promise.all([import('./booking-email.server'),import('./booking-email'),import('./email.server')]);
 const names=await context.supabase.from('admin_activity').select('summary').eq('entity_id',row.id).eq('action','guest_names').limit(1).maybeSingle();
 const booking=await toEmailBooking(row,`NR-${row.id.slice(0,8).toUpperCase()}`,((names.data?.summary??{}) as {names?:string[]}).names??[]);
 const message=bookingEmail(booking,{confirmed:true,totalTnd:data.totalTnd,note:data.note});
 // Send first: a booking is only marked confirmed once the guest has the voucher.
 const failure=await sendEmail(row.email,message.subject,message.html);
 if(failure){await recordActivity(context.supabase,context.userId,'email_failed','booking_requests',data.id,{reason:failure});throw new Error(`Booking not confirmed, the email was not sent. ${failure}`);}
 }
 const {error:updateError}=await context.supabase.from('booking_requests').update({status:'reviewed'}).eq('id',data.id);if(updateError)throw updateError;
 await recordActivity(context.supabase,context.userId,'confirmed','booking_requests',data.id,{totalTnd:data.totalTnd,emailed:data.sendEmail});return {ok:true};
});
/** A booking taken by phone or at the desk. It is confirmed at once and no email is sent. */
export const createStaffBooking=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({guestName:z.string().trim().min(1).max(100),phone:z.string().trim().max(50),email:z.union([z.email().max(255),z.literal('')]),arrival:z.string().date(),departure:z.string().date(),adults:z.number().int().min(1).max(20),children:z.array(z.number().int().min(0).max(17)).max(20),room:z.string().min(1).max(200),board:z.enum(boardPlans),country:z.string().trim().max(100),totalTnd:z.number().positive().max(1_000_000),notes:z.string().trim().max(5000),otherAdults:z.array(z.string().trim().min(2).max(100)).max(19).default([])}).refine(v=>v.departure>v.arrival,{message:'Departure must be after arrival'}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const id=crypto.randomUUID();
 // The table requires an address; .invalid can never receive mail.
 const email=data.email||`no-email-${id.slice(0,8)}@nahrawess.invalid`;
 const {error}=await supabaseAdmin.from('booking_requests').insert({id,arrival:data.arrival,departure:data.departure,adults:data.adults,child_ages:data.children,room_preference:data.room,board_preference:data.board,guest_name:data.guestName,email,phone:data.phone,country:data.country,language:'fr',display_currency:'TND',rate_currency:'TND',consent:true});
 if(error)throw new Error(error.message.includes('Invalid stay dates')?'Arrival cannot be in the past.':error.message);
 const {error:updateError}=await supabaseAdmin.from('booking_requests').update({status:'reviewed',admin_notes:data.notes}).eq('id',id);if(updateError)throw updateError;
 await recordActivity(context.supabase,context.userId,'confirmed','booking_requests',id,{totalTnd:data.totalTnd,emailed:false});
 if(data.otherAdults.length)await recordActivity(context.supabase,context.userId,'guest_names','booking_requests',id,{names:data.otherAdults} as unknown as Record<string,Json>);
 return {ok:true};
});
export const saveSettings=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({section:z.enum(['stopSales','offers','site','inventory']),value:z.unknown()}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);
 const {loadSettings}=await import('./settings.server');
 // Merge one section into the latest version so screens do not overwrite each other.
 const next=settingsSchema.parse({...(await loadSettings(context.supabase)),[data.section]:data.value});
 await recordActivity(context.supabase,context.userId,'settings_saved','hotel_settings',data.section,next as unknown as Record<string,Json>);return {ok:true};
});
export const recordPayment=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({bookingId:z.string().uuid(),amount:z.number().min(-1_000_000).max(1_000_000).refine(v=>v!==0),method:z.enum(paymentMethods),paidOn:z.string().date(),note:z.string().trim().max(300)}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {bookingId,...payment}=data;
 await recordActivity(context.supabase,context.userId,'payment','booking_requests',bookingId,payment);return {ok:true};
});
export const voidPayment=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid()}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);
 // Payments are never deleted: a void entry keeps the trail.
 await recordActivity(context.supabase,context.userId,'payment_void','payment',data.id);return {ok:true};
});
export const uploadAdminImage=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>uploadSchema.parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const bytes=Buffer.from(data.base64,'base64');if(bytes.length===0||bytes.length>8*1024*1024)throw new Error('Image must be smaller than 8 MB');const extension=data.fileType==='image/png'?'png':data.fileType==='image/webp'?'webp':'jpg';const path=`${data.target}/${crypto.randomUUID()}.${extension}`;
 const {error:uploadError}=await context.supabase.storage.from('website-images').upload(path,bytes,{contentType:data.fileType,upsert:false});if(uploadError)throw uploadError;
 let error=null;
 if(data.target==='room'){const result=await context.supabase.from('room_photos').insert({room_id:data.targetId,url:path,storage_path:path,alt_en:data.alt.en,alt_fr:data.alt.fr,alt_ar:data.alt.ar,sort_order:data.sortOrder});error=result.error;}
 else if(data.target==='site'){const row={url:path,storage_path:path,alt_en:data.alt.en,alt_fr:data.alt.fr,alt_ar:data.alt.ar,sort_order:data.sortOrder,active:data.active};const result=data.targetId?await context.supabase.from('site_images').update(row).eq('id',data.targetId):await context.supabase.from('site_images').insert({...row,slot:data.slot});error=result.error;}
 else {const result=await context.supabase.from('profiles').update({avatar_url:path,avatar_path:path}).eq('id',context.userId);error=result.error;}
 if(error){await context.supabase.storage.from('website-images').remove([path]);throw error;}
 await recordActivity(context.supabase,context.userId,'uploaded',data.target==='room'?'room_photo':data.target==='site'?'site_image':'profile',data.targetId||context.userId);return {ok:true};
});
export const removeRoomPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid()}).parse(input)).handler(async ({data,context})=>{
 await assertAdmin(context.supabase,context.userId);const {data:photo,error:readError}=await context.supabase.from('room_photos').select('storage_path').eq('id',data.id).single();if(readError)throw readError;const {error}=await context.supabase.from('room_photos').delete().eq('id',data.id);if(error)throw error;if(photo.storage_path)await context.supabase.storage.from('website-images').remove([photo.storage_path]);await recordActivity(context.supabase,context.userId,'removed','room_photo',data.id);return {ok:true};
});

export const adminDataQueryOptions=queryOptions({queryKey:['admin-data'],queryFn:()=>getAdminData(),staleTime:15_000});
