/** Guest emails. Pure functions, so they can be tested and previewed without sending. */
export type EmailBooking = {
  reference: string;
  language: "en" | "fr" | "ar";
  guestName: string;
  otherAdults?: string[];
  arrival: string;
  departure: string;
  adults: number;
  childAges: number[];
  roomName: string;
  board: string;
  email: string;
  phone: string;
  /** Set when the guest browsed in euros: TND for 1 EUR. */
  eurRate?: number | null;
};

/** `confirmed` turns the message into the confirmation with its voucher. */
export type EmailExtra = {
  confirmed: boolean;
  totalTnd: number | null;
  note?: string;
};

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const copy = {
  en: {
    hello: "Hello",
    pendingSubject: "We received your booking request",
    pendingTitle: "Your booking is pending confirmation",
    pendingText:
      "Thank you for choosing Nahrawess. We have received your request and our team will review it. No room is reserved and no payment has been taken yet. We will email you once it is confirmed.",
    confirmedSubject: "Your booking is confirmed",
    confirmedTitle: "Your booking is confirmed",
    confirmedText:
      "Good news: the hotel has confirmed your stay. Your voucher is below. Please show it, printed or on your phone, when you check in.",
    pendingBadge: "Pending confirmation",
    voucher: "Booking voucher",
    confirmedBadge: "Confirmed",
    reference: "Reference",
    guest: "Guest",
    arrival: "Arrival",
    departure: "Departure",
    nights: "Nights",
    adults: "Adults",
    children: "Children (ages)",
    room: "Room",
    board: "Board",
    halfBoard: "Half board",
    allInclusive: "All Inclusive Soft",
    contact: "Contact",
    estimate: "Accommodation estimate",
    total: "Confirmed accommodation total",
    charges: "Tourist tax, the invoice fee and extras are not included.",
    checkIn: "Check-in from 14:00. Room check-out before 12:00.",
    note: "Message from the hotel",
    questions: "Questions? Contact reservations",
  },
  fr: {
    hello: "Bonjour",
    pendingSubject: "Nous avons reçu votre demande de séjour",
    pendingTitle: "Votre réservation est en attente de confirmation",
    pendingText:
      "Merci d’avoir choisi Nahrawess. Nous avons reçu votre demande et notre équipe va l’examiner. Aucune chambre n’est réservée et aucun paiement n’a été prélevé. Nous vous écrirons dès la confirmation.",
    confirmedSubject: "Votre réservation est confirmée",
    confirmedTitle: "Votre réservation est confirmée",
    confirmedText:
      "Bonne nouvelle : l’hôtel a confirmé votre séjour. Votre voucher figure ci-dessous. Présentez-le, imprimé ou sur votre téléphone, à votre arrivée.",
    pendingBadge: "En attente de confirmation",
    voucher: "Voucher de réservation",
    confirmedBadge: "Confirmée",
    reference: "Référence",
    guest: "Client",
    arrival: "Arrivée",
    departure: "Départ",
    nights: "Nuits",
    adults: "Adultes",
    children: "Enfants (âges)",
    room: "Chambre",
    board: "Formule",
    halfBoard: "Demi-pension",
    allInclusive: "All Inclusive Soft",
    contact: "Coordonnées",
    estimate: "Estimation de l’hébergement",
    total: "Total hébergement confirmé",
    charges: "Taxe de séjour, frais de facture et extras non inclus.",
    checkIn: "Arrivée dès 14:00. Libération de la chambre avant 12:00.",
    note: "Message de l’hôtel",
    questions: "Des questions ? Contactez les réservations",
  },
  ar: {
    hello: "مرحباً",
    pendingSubject: "استلمنا طلب إقامتكم",
    pendingTitle: "حجزكم بانتظار التأكيد",
    pendingText:
      "شكراً لاختياركم نهراوس. استلمنا طلبكم وسيقوم فريقنا بمراجعته. لم تُحجز أي غرفة ولم يُحصّل أي مبلغ بعد. سنراسلكم فور تأكيد الحجز.",
    confirmedSubject: "تم تأكيد حجزكم",
    confirmedTitle: "تم تأكيد حجزكم",
    confirmedText:
      "يسرّنا إعلامكم بأن الفندق أكد إقامتكم. تجدون قسيمة الحجز أدناه. يرجى إظهارها، مطبوعة أو على الهاتف، عند الوصول.",
    pendingBadge: "بانتظار التأكيد",
    voucher: "قسيمة الحجز",
    confirmedBadge: "مؤكد",
    reference: "المرجع",
    guest: "الضيف",
    arrival: "الوصول",
    departure: "المغادرة",
    nights: "الليالي",
    adults: "البالغون",
    children: "الأطفال (الأعمار)",
    room: "الغرفة",
    board: "نظام الإقامة",
    halfBoard: "نصف إقامة",
    allInclusive: "شامل كلياً سوفت",
    contact: "الاتصال",
    estimate: "تقدير تكلفة الإقامة",
    total: "المبلغ المؤكد للإقامة",
    charges: "ضريبة الإقامة ورسوم الفاتورة والإضافات غير مشمولة.",
    checkIn: "تسجيل الدخول من 14:00. إخلاء الغرفة قبل 12:00.",
    note: "رسالة من الفندق",
    questions: "لديكم أسئلة؟ اتصلوا بقسم الحجوزات",
  },
} as const;

export function bookingEmail(booking: EmailBooking, extra: EmailExtra) {
  const t = copy[booking.language];
  const rtl = booking.language === "ar";
  const start = rtl ? "right" : "left";
  const nights = Math.round(
    (Date.parse(booking.departure) - Date.parse(booking.arrival)) / 86400000,
  );
  const rows: [string, string][] = [
    [t.reference, booking.reference],
    [t.guest, [booking.guestName, ...(booking.otherAdults ?? [])].join(", ")],
    [t.arrival, booking.arrival],
    [t.departure, booking.departure],
    [t.nights, String(nights)],
    [t.adults, String(booking.adults)],
    ...(booking.childAges.length
      ? [[t.children, booking.childAges.join(", ")] as [string, string]]
      : []),
    [t.room, booking.roomName || "—"],
    [t.board, booking.board === "DP" ? t.halfBoard : t.allInclusive],
    [t.contact, `${booking.email} · ${booking.phone}`],
    ...(extra.totalTnd !== null
      ? [
          [
            extra.confirmed ? t.total : t.estimate,
            `${extra.totalTnd.toFixed(3)} TND${
              booking.eurRate ? ` (≈ ${(extra.totalTnd / booking.eurRate).toFixed(2)} €)` : ""
            }`,
          ] as [string, string],
        ]
      : []),
  ];
  const table = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:9px 0;border-bottom:1px solid #e4edf4;color:#4a5d75;font-size:13px;text-align:${start}">${label}</td><td style="padding:9px 0 9px 12px;border-bottom:1px solid #e4edf4;font-weight:bold;font-size:14px;text-align:${start}">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const [badge, badgeColor] = extra.confirmed
    ? [t.confirmedBadge, "#d8f2e3;color:#10663a"]
    : [t.pendingBadge, "#fdf0cf;color:#8a5c00"];
  const subject = `${extra.confirmed ? t.confirmedSubject : t.pendingSubject} · ${booking.reference}`;
  const html = `<!doctype html><html lang="${booking.language}" dir="${rtl ? "rtl" : "ltr"}"><body style="margin:0;background:#eef4f8;font-family:Arial,Helvetica,sans-serif;color:#0c2340">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden" dir="${rtl ? "rtl" : "ltr"}">
<tr><td style="background:#07284f;color:#ffffff;padding:26px 30px;text-align:${start}"><div style="font-size:22px;font-weight:bold">Nahrawess Resort &amp; Thalasso</div><div style="color:#f2b33d;font-size:13px;margin-top:4px">Hammamet · ★★★★</div></td></tr>
<tr><td style="padding:30px;text-align:${start}">
<span style="display:inline-block;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:bold;background:${badgeColor}">${badge}</span>
<h1 style="font-size:23px;margin:18px 0 12px">${extra.confirmed ? t.confirmedTitle : t.pendingTitle}</h1>
<p style="font-size:15px;line-height:1.6;margin:0 0 8px">${t.hello} ${escapeHtml(booking.guestName)},</p>
<p style="font-size:15px;line-height:1.6;margin:0 0 22px">${extra.confirmed ? t.confirmedText : t.pendingText}</p>
${extra.note ? `<p style="background:#e3f4f3;border-radius:10px;padding:14px;font-size:14px;line-height:1.6"><strong>${t.note}:</strong> ${escapeHtml(extra.note)}</p>` : ""}
<div style="${extra.confirmed ? "border:2px dashed #0f8f8d;border-radius:14px;padding:20px" : ""}">
${extra.confirmed ? `<div style="font-size:17px;font-weight:bold;color:#0f8f8d;margin-bottom:8px">${t.voucher}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${table}</table>
<p style="font-size:12px;color:#4a5d75;line-height:1.6;margin:14px 0 0">${t.charges}<br>${t.checkIn}</p>
</div></td></tr>
<tr><td style="background:#f6fafc;padding:20px 30px;font-size:12px;line-height:1.8;color:#4a5d75;text-align:${start}">${t.questions}: reservation@nahrawess.tn · <span dir="ltr">+216 27 899 184</span><br>Route Touristique Hammamet Nord, 8050 Hammamet, Tunisia</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html };
}
