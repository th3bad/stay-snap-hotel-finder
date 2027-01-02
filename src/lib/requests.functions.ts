import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { bookingSchema, contactSchema, type BookingInput } from './booking-schema';
import { stoppedBy } from './settings';
// Public submission actions: validated insert-only operations, never reads of guest data.
export const submitBooking = createServerFn({ method: 'POST' })
 .inputValidator((input: unknown) => {
  bookingSchema.parse(input);
  // The handler parses again: the parsed form (country by name) would not validate twice.
  return input as BookingInput;
 })
 .handler(async ({data}) => {
  const { website: _honeypot, other_adults: otherAdults, ...row } = bookingSchema.parse(data);
  const {checkEmailAddress}=await import('./email-check.server');
  if(await checkEmailAddress(row.email))return {ok:false,reference:'',emailed:false,error:'email'};
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  // Closed dates are enforced here, whatever the browser showed.
  const {loadSettings}=await import('./settings.server');
  const settings=await loadSettings();
  if(!settings.site.bookingOpen||stoppedBy(settings.stopSales,row.room_preference,row.arrival,row.departure))
   return {ok:false,reference:'',emailed:false,error:'closed'};
  const {error} = await supabaseAdmin.from('booking_requests').insert({...row,rate_currency:'TND'});
  if(error && error.code !== '23505') return {ok:false,reference:'',emailed:false,error:'Unable to save. Please check your dates or try again in a minute.'};
  const reference=`NR-${row.id.slice(0,8).toUpperCase()}`;
  if(!error&&otherAdults.length){
   // The table has no column for companions, so their names are kept beside the booking.
   const {error:namesError}=await supabaseAdmin.from('admin_activity').insert({actor_id:'00000000-0000-0000-0000-000000000000',action:'guest_names',entity_type:'booking_requests',entity_id:row.id,summary:{names:otherAdults}});
   if(namesError)await supabaseAdmin.from('booking_requests').update({extras:`${row.extras}\nOther adults: ${otherAdults.join(', ')}`.trim().slice(0,2000)}).eq('id',row.id);
  }
  // A repeated submission (23505) already had its email.
  let emailed=Boolean(error);
  if(!error){
   // The request is saved; an email problem must never turn that into a failure.
   try{
    const {emailBooking}=await import('./booking-email.server');
    emailed=await emailBooking(row,reference,otherAdults);
   }catch(mailError){console.error('Booking email failed',mailError);}
  }
  return {ok:true,reference,emailed,error:''};
 });
export const checkEmail = createServerFn({method:'POST'})
 .inputValidator((input:unknown) => z.object({email:z.email().max(255)}).parse(input))
 .handler(async ({data}) => {
  const {checkEmailAddress}=await import('./email-check.server');
  return {problem:await checkEmailAddress(data.email)};
 });
export const submitContact = createServerFn({method:'POST'})
 .inputValidator((input:unknown) => contactSchema.parse(input))
 .handler(async ({data}) => {
  const {website:_honeypot,...row} = data;
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const {error} = await supabaseAdmin.from('contact_submissions').insert(row);
  if(error && error.code !== '23505') return {ok:false,reference:''};
  return {ok:true,reference:`NE-${row.id.slice(0,8).toUpperCase()}`};
 });
