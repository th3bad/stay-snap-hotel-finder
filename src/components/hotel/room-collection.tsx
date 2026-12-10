import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Images, BedDouble } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { roomTypes, type RoomType } from '@/lib/hotel-facts';
import { useHotel } from './context';

function RoomCard({room,onPhoto}:{room:RoomType;onPhoto:(room:RoomType)=>void}) {
 const {t}=useHotel();const photo=room.photos[0];
 return <article className="room-card">
  {photo?<button type="button" className="room-photo" aria-label={`${t(['View photos','Voir les photos','عرض الصور'])}: ${t(room.name)}`} onClick={()=>onPhoto(room)}><img src={photo.src} alt={t(photo.alt)} width="1024" height="683" loading="lazy"/><span><Images size={15}/>{room.photos.length} {t(['photos','photos','صور'])}</span></button>:<div className="room-photo room-photo-pending"><BedDouble size={36}/><p>{t(['Category photography pending','Photos de cette catégorie en attente','صور هذه الفئة قيد الانتظار'])}</p></div>}
  <div className="room-card-copy"><span className="section-kicker">{room.source==='booking'?t(['Booking.com room collection','Collection de chambres Booking.com','مجموعة غرف Booking.com']):t(['Hotel fact sheet','Fiche hôtelière','بيانات الفندق'])}</span><h2>{t(room.name)}</h2><p>{t(room.description)}</p><p className="room-rate-note">{t(room.rateNote)}</p><Button asChild variant="outline"><Link to="/booking" search={{room:room.id,adults:room.defaultAdults}}>{t(['Check TND estimate','Voir l’estimation TND','عرض تقدير الدينار'])}<ArrowRight size={16}/></Link></Button></div>
 </article>;
}

export function RoomCollection() {
 const {t}=useHotel();const [room,setRoom]=useState<RoomType|null>(null);const [index,setIndex]=useState(0);const photo=room?.photos[index];
 return <section className="room-collection"><div className="room-collection-intro"><span className="section-kicker">{t(['Find your room','Trouvez votre chambre','اختاروا غرفتكم'])}</span><h2>{t(['A room for your kind of escape','Une chambre à votre image','غرفة تناسب إقامتكم'])}</h2><p>{t(['Choose garden views, a partial sea view or space for the family. Our authorized Booking.com photos are shared across some listed options; your exact room and layout are confirmed by the hotel.','Choisissez la vue jardin, la vue mer partielle ou l’espace pour la famille. Certaines options Booking.com partagent les mêmes photos autorisées ; chambre et configuration exactes confirmées par l’hôtel.','اختاروا إطلالة الحديقة أو البحر الجزئية أو مساحة للعائلة. تشترك بعض خيارات Booking.com في الصور المعتمدة نفسها؛ يؤكد الفندق الغرفة والتخطيط الدقيقين.'])}</p><p>{t(['Prices use your hotel’s approved TND tariff—not Booking.com prices. Single, double and triple options are occupancy choices, not additional room inventory.','Les prix utilisent le tarif TND approuvé de l’hôtel, pas les prix Booking.com. Les options single, double et triple sont des occupations, pas un inventaire supplémentaire.','الأسعار حسب تعريفة الفندق المعتمدة بالدينار وليست أسعار Booking.com. المفردة والمزدوجة والثلاثية خيارات إشغال وليست مخزوناً إضافياً.'])}</p></div>
 <div className="room-grid">{roomTypes.map(r=><RoomCard key={r.id} room={r} onPhoto={r=>{setRoom(r);setIndex(0);}}/>)}</div>
 <Dialog open={room!==null} onOpenChange={open=>{if(!open)setRoom(null);}}><DialogContent className="preview-dialog max-w-4xl"><DialogHeader><DialogTitle>{room?t(room.name):''}</DialogTitle><DialogDescription>{t(['Authorized Nahrawess photography from Booking.com. Exact allocation is confirmed by the hotel.','Photos Nahrawess autorisées provenant de Booking.com. Attribution exacte confirmée par l’hôtel.','صور نهراوس المعتمدة من Booking.com. يؤكد الفندق تخصيص الغرفة الدقيق.'])}</DialogDescription></DialogHeader>{photo&&<img className="lightbox-image" src={photo.src} alt={t(photo.alt)} width="1024" height="683"/>}<div className="room-gallery-controls"><Button variant="outline" onClick={()=>setIndex((index+(room?.photos.length??1)-1)%(room?.photos.length??1))}>{t(['Previous','Précédente','السابقة'])}</Button><span aria-live="polite">{index+1} / {room?.photos.length??0}</span><Button variant="outline" onClick={()=>setIndex((index+1)%(room?.photos.length??1))}>{t(['Next','Suivante','التالية'])}</Button></div></DialogContent></Dialog>
 </section>;
}