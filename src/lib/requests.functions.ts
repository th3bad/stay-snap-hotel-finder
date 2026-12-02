import { createServerFn } from '@tanstack/react-start';
import { bookingSchema, contactSchema } from './booking-schema';
// Public submission actions: validated insert-only operations, never reads of guest data.
export const submitBooking = createServerFn({ method: 'POST' })
 .inputValidator((input: unknown) => bookingSchema.parse(input))
 .handler(async ({data}) => {
  const { website: _honeypot, ...row } = data;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const {error} = await supabaseAdmin.from('booking_requests').insert({...row,rate_currency:'TND'});
  if(error && error.code !== '23505') return {ok:false,reference:'',error:'Unable to save. Please check your dates or try again in a minute.'};
  return {ok:true,reference:`NR-${row.id.slice(0,8).toUpperCase()}`,error:''};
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
