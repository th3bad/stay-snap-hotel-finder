import { Link } from '@tanstack/react-router';
import { ArrowRight, Waves } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pages, type PageKey } from '@/lib/hotel-pages';
import { useHotel } from './context';
import { HotelShell } from './shell';
import { HotelGallery } from './gallery';
import { EnquiryForm } from './enquiry';
import { SeasonalRates } from './rates';
import { RoomCollection } from './room-collection';
export function ContentPage({page}:{page:PageKey}) {
 const {t}=useHotel();const p=pages[page];return <HotelShell><main><section className={p.image?'page-cover':'page-heading'}>{p.image&&<img src={p.image} alt={p.imageAlt?t(p.imageAlt):t(p.title)} width="1920" height="1440" fetchPriority="high"/>}<div><span className="section-kicker">Nahrawess · Hammamet</span><h1>{t(p.title)}</h1><p>{t(p.intro)}</p></div></section><div className="page-body">{page==='spa'&&<div className="spa-missing"><Waves size={36}/><p>{t(['Five Senses photography · [TO COMPLETE]','Photos Five Senses · [À COMPLÉTER]','صور فايف سينسز · [يُستكمل]'])}</p></div>}{page==='gallery'&&<HotelGallery/>}{page==='rooms'&&<RoomCollection/>}{page==='faq'?<div className="faq-list">{p.sections.map((s,i)=><details key={i} open={i===0}><summary>{t(s.title)}</summary><p>{t(s.text)}</p></details>)}</div>:p.sections.map((s,i)=><section className="content-section" key={i}><h2>{t(s.title)}</h2><p>{t(s.text)}</p></section>)}{page==='offers'&&<SeasonalRates/>}{page==='location'&&<Button asChild variant="outline"><a href="https://maps.app.goo.gl/WMFUCfYj7o7cgCif9" target="_blank" rel="noopener noreferrer">{t(['Open map','Ouvrir la carte','فتح الخريطة'])}<ArrowRight size={16}/></a></Button>}{(page==='contact'||page==='spa'||page==='events')&&<EnquiryForm kind={page==='spa'?'spa':page==='events'?'event':'hotel'}/>}<div className="page-next"><p>{t(['A little time away?','Un peu de temps pour vous ?','وقت للراحة؟'])}</p><Button asChild><Link to="/booking">{t(['Prepare a booking request','Préparer une demande de séjour','إعداد طلب إقامة'])}<ArrowRight size={16}/></Link></Button></div></div></main></HotelShell>;
}
