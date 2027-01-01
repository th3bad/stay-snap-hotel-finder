import { Link } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { ArrowRight, MapPin, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/nahrawess-logo.png.asset.json';
import footerLogo from '@/assets/nahrawess-footer-logo.png.asset.json';
import { useHotel, type Language, type Words } from './context';
export const navigation = [
 {to:'/rooms',label:['Rooms & Suites','Chambres & Suites','الغرف والأجنحة']},
 {to:'/spa',label:['Five Senses Spa','Spa Five Senses','سبا فايف سينسز']},
 {to:'/pools-beach',label:['Pools & Beach','Piscines & Plage','المسابح والشاطئ']},
 {to:'/gallery',label:['Gallery','Galerie','الصور']},
 {to:'/contact',label:['Contact','Contact','الاتصال']},
] as const;
const more = [
 {to:'/dining',label:['Dining & Bars','Restaurants & Bars','المطاعم والبارات']},
 {to:'/family',label:['Family & Entertainment','Famille & Animation','العائلة والترفيه']},
 {to:'/events',label:['Events','Événements','الفعاليات']},
 {to:'/offers',label:['Offers','Offres','العروض']},
 {to:'/location',label:['Location','Situation','الموقع']},
 {to:'/faq',label:['FAQ','FAQ','الأسئلة الشائعة']},
] as const;
export function HotelShell({children}:{children:ReactNode}) {
 const {t,language,setLanguage,currency,setCurrency,settings}=useHotel(); const [menu,setMenu]=useState(false);
 return <div id="top"><header className="site-header"><div className="utility-bar"><span className="utility-location"><MapPin size={11}/>{t(['HAMMAMET, TUNISIA','HAMMAMET, TUNISIE','الحمامات، تونس'])}</span><span className="utility-slogan">{t(['A MEDITERRANEAN STATE OF MIND','L’ESPRIT MÉDITERRANÉEN','روح البحر المتوسط'])}</span><div className="utility-tools"><select aria-label="Display currency" value={currency} onChange={e=>setCurrency(e.target.value==='EUR'?'EUR':'TND')}><option value="TND">TND</option><option value="EUR">EUR ≈</option></select><select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value as Language)}><option value="en">EN</option><option value="fr">FR</option><option value="ar">العربية</option></select></div></div>{settings.site.announcementActive&&(settings.site.announcement[language]||settings.site.announcement.en)&&<p className="announcement">{settings.site.announcement[language]||settings.site.announcement.en}</p>}<div className="main-nav"><Link className="wordmark" to="/" aria-label="Nahrawess Resort home"><img className="brand-logo" src={logo.url} alt="Nahrawess Resort" width="148" height="97"/></Link><nav className="nav-links" aria-label="Main navigation">{navigation.map(n=><Button asChild variant="ghost" className="nav-link" key={n.to}><Link to={n.to} onClick={()=>setMenu(false)}>{t(n.label)}</Link></Button>)}</nav><div className="nav-actions"><Button asChild className="book-button"><Link to="/booking" onClick={()=>setMenu(false)}>{t(['Book now','Réserver','احجز الآن'])}<ArrowRight size={15}/></Link></Button><Button variant="ghost" size="icon" className="mobile-menu-button" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</Button></div></div>{menu&&<nav className="mobile-nav" aria-label="Mobile navigation">{[...navigation,...more].map(n=><Button asChild variant="ghost" key={n.to}><Link to={n.to} onClick={()=>setMenu(false)}>{t(n.label)}</Link></Button>)}</nav>}</header>{children}<footer className="footer"><div className="footer-top"><div><Link to="/" className="wordmark footer-logo" aria-label="Nahrawess Resort home"><img className="brand-logo" src={footerLogo.url} alt="Nahrawess Resort — transparent official logo" width="148" height="97"/></Link><p className="mt-5">{t(['Hammamet, Tunisia','Hammamet, Tunisie','الحمامات، تونس'])}<br/>{t(['Your Mediterranean escape.','Votre escapade méditerranéenne.','إجازتكم المتوسطية.'])}</p></div><div><h3>{t(['Discover Nahrawess','Découvrir Nahrawess','اكتشفوا نهراوس'])}</h3><nav className="footer-links">{more.map(n=><Link key={n.to} to={n.to}>{t(n.label)}</Link>)}</nav></div><div><h3>{t(['Let’s plan your stay','Préparons votre séjour','لنخطط لإقامتكم'])}</h3><p><a href="mailto:reservation@nahrawess.tn">reservation@nahrawess.tn</a><br/><a href="tel:+21627899184">+216 27 899 184</a><br/>{t(['Route Touristique Hammamet Nord · 8050 Hammamet','Route Touristique Hammamet Nord · 8050 Hammamet','الطريق السياحي الحمامات الشمالية · 8050 الحمامات'])}</p><Button asChild className="book-button mt-4"><Link to="/booking">{t(['Booking request','Demande de séjour','طلب إقامة'])}<ArrowRight size={15}/></Link></Button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Nahrawess Resort</span><span>{t(['REQUESTS ONLY · NO LIVE RESERVATIONS','DEMANDES UNIQUEMENT · AUCUNE RÉSERVATION EN DIRECT','طلبات فقط · لا حجوزات مباشرة'])}</span><Link to="/booking-policies">{t(['Booking policies','Conditions de réservation','شروط الحجز'])}</Link><Link to="/privacy">{t(['Privacy','Confidentialité','الخصوصية'])}</Link></div></footer></div>;
}
