import { createFileRoute } from '@tanstack/react-router';
import { BookingForm } from '@/components/hotel/booking-form';
type BookingSearch = {arrival?:string;departure?:string;adults?:number;room?:string};
export const Route = createFileRoute('/booking')({
 validateSearch:(search:Record<string,unknown>):BookingSearch=>{
  const result:BookingSearch={};
  if(typeof search['arrival']==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(search['arrival']))result.arrival=search['arrival'];
  if(typeof search['departure']==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(search['departure']))result.departure=search['departure'];
  const adults=Number(search['adults']);if(Number.isInteger(adults)&&adults>=1&&adults<=20)result.adults=adults;
  if(typeof search['room']==='string')result.room=search['room'];
  return result;
 },
 head:()=>({meta:[{title:'Booking request | Nahrawess Resort, Hammamet'},{name:'description',content:'Request your stay at Nahrawess Resort in Hammamet. Rates per person per night in TND, with estimated EUR equivalents; subject to hotel review.'},{property:'og:title',content:'Request your stay | Nahrawess Resort'},{property:'og:description',content:'Prepare a stay request for Nahrawess Resort. No room is confirmed until the hotel accepts your request.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Page,
});
function Page(){return <BookingForm initial={Route.useSearch()}/>;}
