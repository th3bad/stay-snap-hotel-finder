import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowDown, ArrowRight, CalendarDays, Check, Globe2, MapPin, Menu, MoveUpRight, Star, Users, Waves, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import coast from '@/assets/nahrawess-coast-pool.webp.asset.json';
import coastMobile from '@/assets/nahrawess-coast-pool-mobile.webp.asset.json';
import beach from '@/assets/nahrawess-beach.webp.asset.json';
import courtyard from '@/assets/nahrawess-courtyard.webp.asset.json';
import resort from '@/assets/nahrawess-resort.webp.asset.json';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Nahrawess Resort | A Mediterranean Escape in Hammamet' },
    { name: 'description', content: 'Discover Nahrawess, a four-star resort in Hammamet, Tunisia. Explore the resort, discover the separate Five Senses spa and prepare a booking request.' },
    { property: 'og:title', content: 'Nahrawess Resort | Hammamet, Tunisia' },
    { property: 'og:description', content: 'A Mediterranean escape in Hammamet. Discover Nahrawess Resort and the separate Five Senses spa.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

function Brand({ footer = false }: { footer?: boolean }) {
  return <a className="wordmark" href="#top" aria-label="Nahrawess Resort home">
    {!footer && <svg className="brand-symbol" viewBox="0 0 50 22" fill="none" aria-hidden="true"><path d="M12 19a13 13 0 0 1 26 0M5 19h40M25 0v4M10 5l4 4M40 5l-4 4M3 11l5 3M47 11l-5 3" stroke="currentColor" strokeWidth="1.1"/></svg>}
    <span className="brand-name">NAHRAWESS</span><span className="brand-caption">R E S O R T · H A M M A M E T</span>
  </a>;
}

type Panel = 'booking' | 'rooms' | 'spa' | 'policies' | null;
function Index() {
  const [panel, setPanel] = useState<Panel>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [currency, setCurrency] = useState('TND');
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [previewed, setPreviewed] = useState(false);
  const [photo, setPhoto] = useState<{ url: string; title: string } | null>(null);
  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false); };
  const openBooking = () => { setPreviewed(false); setPanel('booking'); setMenuOpen(false); };
  const nav = [
    { label: 'Rooms & Suites', action: () => setPanel('rooms') },
    { label: 'Five Senses Spa', action: () => scrollTo('five-senses') },
    { label: 'Experiences', action: () => scrollTo('experiences') },
    { label: 'Gallery', action: () => scrollTo('gallery') },
    { label: 'Contact', action: () => scrollTo('contact') },
  ];
  return <div id="top">
    <header className="site-header">
      <div className="utility-bar">
        <span className="utility-location"><MapPin size={11} strokeWidth={1.3}/> HAMMAMET, TUNISIA</span>
        <span className="utility-slogan">A MEDITERRANEAN STATE OF MIND</span>
        <div className="utility-tools"><label><span className="sr-only">Preferred currency</span><select aria-label="Preferred currency" value={currency} onChange={e => setCurrency(e.target.value)}><option>TND</option><option>EUR</option><option>GBP</option><option>USD</option></select></label><span className="flex items-center gap-1.5"><Globe2 size={11}/> EN</span></div>
      </div>
      <div className="main-nav"><Brand/><nav className="nav-links" aria-label="Main navigation">{nav.map(item => <Button key={item.label} className="nav-link" variant="ghost" onClick={item.action}>{item.label}</Button>)}</nav><div className="nav-actions"><Button className="book-button" onClick={openBooking}>Book now <ArrowRight size={15}/></Button><Button variant="ghost" size="icon" className="mobile-menu-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</Button></div></div>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{nav.map(item => <Button key={item.label} variant="ghost" onClick={item.action}>{item.label}</Button>)}</nav>}
    </header>
    <main>
      <section className="hero" aria-label="Nahrawess Resort overlooking the Mediterranean">
        <picture><source media="(max-width: 650px)" srcSet={coastMobile.url}/><img className="hero-photo" src={coast.url} alt="Nahrawess Resort's circular pool, palm-lined grounds and beach beside the turquoise Mediterranean" fetchPriority="high" width="1920" height="1440"/></picture>
        <div className="hero-copy"><div className="hero-stars" aria-label="4-star resort">{[0,1,2,3].map(i => <Star key={i} size={10} fill="currentColor" strokeWidth={0}/>)}</div><p className="eyebrow">Hammamet · Tunisia</p><h1>Nahrawess Resort</h1><p className="hero-tagline">A Mediterranean state of mind.</p><p className="hero-subtitle">The sea in front of you. A little more time for yourself.</p><Button variant="outline" className="hero-explore" onClick={() => scrollTo('welcome')}>DISCOVER NAHRAWESS <ArrowDown size={13}/></Button></div>
        <div className="hero-bottom"><span>ON THE SHORES OF HAMMAMET</span><span className="flex items-center gap-3">EXPLORE <ArrowDown size={13}/></span></div>
      </section>
      <section className="booking-band" aria-label="Prepare your booking request">
        <form className="booking-form" onSubmit={e => { e.preventDefault(); openBooking(); }}>
          <div className="booking-field"><label htmlFor="arrival"><CalendarDays size={12}/> Arrival</label><input id="arrival" type="date" aria-label="Arrival date" value={arrival} onChange={e => {setArrival(e.target.value); if(departure && e.target.value >= departure) setDeparture('');}}/></div>
          <div className="booking-field"><label htmlFor="departure"><CalendarDays size={12}/> Departure</label><input id="departure" type="date" aria-label="Departure date" min={arrival || undefined} value={departure} onChange={e => setDeparture(e.target.value)}/></div>
          <div className="booking-field"><label htmlFor="adults"><Users size={12}/> Guests</label><select id="adults" value={adults} onChange={e => setAdults(e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={String(n)}>{n} adult{n>1?'s':''}</option>)}</select></div>
          <Button className="request-button" type="submit">BOOKING REQUEST <ArrowRight size={15}/></Button>
        </form><p className="booking-note">A request, not a confirmed reservation · Rates per person, per night · Preferred currency: {currency}</p>
      </section>
      <section id="welcome" className="welcome"><span className="section-kicker">Welcome to Nahrawess</span><h2>Some places invite you to stay.<br/><em>Others invite you to slow down.</em></h2><p>Find your own rhythm on Tunisia’s Mediterranean coast. A sunlit escape in Hammamet, where days unfold between the sea, moments together, and time that is simply yours.</p><Waves className="welcome-mark" size={29} strokeWidth={1}/></section>
      <section id="experiences" className="experiences"><div className="section-top"><div><span className="section-kicker">Your days, your way</span><h2 className="section-heading">The art of getting away</h2></div><Button variant="ghost" className="text-action" onClick={() => scrollTo('gallery')}>A glimpse of Nahrawess <ArrowRight size={16}/></Button></div>
        <div className="experience-grid">
          {[
            {title:'Make yourself at home',label:'THE RESORT',image:resort.url,alt:'White Nahrawess Resort buildings and palms around the outdoor pool',action:()=>setPanel('rooms')},
            {title:'A slower kind of day',label:'POOLSIDE MOMENTS',image:coast.url,alt:'Circular pool at Nahrawess with the Mediterranean beyond',action:()=>setPhoto({url:coast.url,title:'Poolside at Nahrawess'})},
            {title:'Meet the Mediterranean',label:'BY THE SEA',image:beach.url,alt:'Straw parasols on the Nahrawess beach beside clear blue water',action:()=>setPhoto({url:beach.url,title:'The Nahrawess shoreline'})},
          ].map(item => <article className="experience-item" key={item.title}><Button variant="ghost" className="gallery-trigger experience-photo" aria-label={`Explore ${item.label.toLowerCase()}`} onClick={item.action}><img src={item.image} alt={item.alt} loading="lazy" width="600" height="650"/></Button><div className="experience-caption"><div><p>{item.label}</p><h3>{item.title}</h3></div><Button size="icon" variant="ghost" aria-label={item.title} onClick={item.action}><MoveUpRight size={20} strokeWidth={1}/></Button></div></article>)}
        </div>
      </section>
      <section id="five-senses" className="spa-band"><div className="spa-copy"><span className="section-kicker">A separate spa experience</span><h2>Five Senses</h2><p>A moment for you, a world of its own.<br/>Discover Five Senses, the separate spa.</p><p className="mt-4">Treatments, opening hours and appointments:<br/>[TO COMPLETE]</p><Button className="text-action" variant="ghost" onClick={() => setPanel('spa')}>Enquire about Five Senses <ArrowRight size={16}/></Button></div><div className="spa-placeholder flex min-h-80 flex-col items-center justify-center gap-4 border-s border-border bg-muted p-8 text-center"><Waves size={42} className="text-gold" strokeWidth={1}/><span className="font-display text-3xl">Five Senses</span><span className="text-xs text-muted-foreground">Spa photography · [TO COMPLETE]</span></div></section>
      <section id="gallery" className="gallery-section"><div className="section-top"><div><span className="section-kicker">Wish you were here</span><h2 className="section-heading">Postcards from Nahrawess</h2></div><span className="text-xs text-muted-foreground">Hammamet, Tunisia</span></div><div className="gallery-row">{[{url:beach.url,title:'The Mediterranean shoreline'},{url:courtyard.url,title:'Nahrawess courtyard at dusk'},{url:resort.url,title:'Around the resort'}].map(item=><Button className="gallery-trigger" key={item.url} variant="ghost" aria-label={`View ${item.title.toLowerCase()}`} onClick={()=>setPhoto(item)}><img src={item.url} alt={item.title} loading="lazy" width="700" height="450"/></Button>)}</div></section>
    </main>
    <footer id="contact" className="footer"><div className="footer-top"><div><Brand footer/><p className="mt-5">Hammamet, Tunisia<br/>Your Mediterranean escape.</p></div><div><h3>Let’s plan your stay</h3><p>Email: [TO COMPLETE]<br/>Phone / WhatsApp: [TO COMPLETE]<br/>Address: [TO COMPLETE]</p></div><div><h3>A little time away?</h3><Button variant="secondary" className="book-button mt-3" onClick={openBooking}>Prepare a booking request <ArrowRight size={15}/></Button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Nahrawess Resort</span><span>HOMEPAGE DESIGN PREVIEW · NO LIVE RESERVATIONS</span><Button variant="link" className="h-auto p-0 text-xs text-primary-foreground" onClick={()=>setPanel('policies')}>Booking & privacy information</Button></div></footer>

    <Dialog open={panel!==null} onOpenChange={open=>{if(!open)setPanel(null);}}><DialogContent className="preview-dialog"><DialogHeader><DialogTitle>{panel==='booking'?'Your stay at Nahrawess':panel==='rooms'?'Rooms & Suites':panel==='spa'?'Five Senses Spa':'Booking & privacy'}</DialogTitle><DialogDescription className="dialog-description">{panel==='booking'?'Booking request · homepage preview':panel==='rooms'?'Room information is awaiting confirmation from the hotel.':panel==='spa'?'Five Senses is a separate spa.':'Hotel-approved information is awaiting completion.'}</DialogDescription></DialogHeader>
      {panel==='booking' ? <form onSubmit={e=>{e.preventDefault();setPreviewed(true);}}>
        <div className="request-summary">{arrival||'Arrival: not selected'} → {departure||'Departure: not selected'}<br/>{adults} adult{adults==='1'?'':'s'} · {children} children · {currency}<br/><span className="text-muted-foreground">Rates per person, per night. Prices and terms: [TO COMPLETE]</span></div>
        <div className="dialog-fields"><label>Arrival<input aria-label="Request arrival" required type="date" value={arrival} onChange={e=>{setArrival(e.target.value);setPreviewed(false);}}/></label><label>Departure<input aria-label="Request departure" required type="date" min={arrival||undefined} value={departure} onChange={e=>{setDeparture(e.target.value);setPreviewed(false);}}/></label><label>Adults<select aria-label="Adults" value={adults} onChange={e=>setAdults(e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label><label>Children<select aria-label="Children" value={children} onChange={e=>setChildren(e.target.value)}>{[0,1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>{Array.from({length:Number(children)},(_,i)=><label key={i}>Child {i+1} age<input aria-label={`Child ${i+1} age`} type="number" min="0" required/></label>)}<label className="dialog-full">Your name<input name="name" autoComplete="name" required/></label><label className="dialog-full">Email address<input name="email" type="email" autoComplete="email" required/></label></div>
        <p className="dialog-footnote">No live availability or payments are connected. Nothing entered here is sent or saved. A room is not reserved.</p><Button className="mt-5 w-full rounded-none" type="submit">Preview request <ArrowRight size={15}/></Button>{previewed&&<div className="preview-alert" role="status"><Check size={16} className="mb-2"/>Request preview complete. Your request has not been sent and no booking has been made. Hotel contact details: [TO COMPLETE]</div>}
      </form> : panel==='rooms'?<div className="dialog-description"><p>Room types, capacities, sizes, amenities and board options: [TO COMPLETE]</p><p className="mt-4">Rates will be quoted per person, per night in your selected currency. No availability or prices are confirmed in this preview.</p><Button className="mt-5 rounded-none" onClick={openBooking}>Prepare a booking request <ArrowRight size={15}/></Button></div>:panel==='spa'?<div className="dialog-description"><p>Treatment menu, prices, opening hours and appointment contact: [TO COMPLETE]</p><p className="mt-4">Spa appointments are separate from hotel reservations. No appointment is booked through this preview.</p></div>:<div className="dialog-description"><p>Check-in, check-out, cancellation, children, deposits and taxes: [TO COMPLETE]</p><p className="mt-4">Privacy contact, data retention and legal notices: [TO COMPLETE]. These policies require hotel and legal review before launch.</p><p className="mt-4">This preview does not process payments, send enquiries, store form details or use analytics cookies.</p></div>}
    </DialogContent></Dialog>
    <Dialog open={photo!==null} onOpenChange={open=>{if(!open)setPhoto(null);}}><DialogContent className="preview-dialog max-w-4xl"><DialogHeader><DialogTitle>{photo?.title}</DialogTitle><DialogDescription>Nahrawess Resort · Hammamet, Tunisia</DialogDescription></DialogHeader>{photo&&<img className="lightbox-image" src={photo.url} alt={photo.title}/>}</DialogContent></Dialog>
  </div>;
}
