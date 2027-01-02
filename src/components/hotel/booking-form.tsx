import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Copy, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { invoiceFee, touristTaxFor } from "@/lib/accounting";
import { localDate } from "@/lib/admin-insights";
import { bookingSchema, nightsBetween, type BookingInput } from "@/lib/booking-schema";
import { countryName, fullPhone, type CountryCode } from "@/lib/countries";
import type { EmailProblem } from "@/lib/email-check";
import { checkEmail, submitBooking } from "@/lib/requests.functions";
import { stayEstimate } from "@/lib/seasonal-pricing";
import { stoppedBy } from "@/lib/settings";
import { CountryAndPhone } from "./contact-fields";
import { useHotel } from "./context";
import { RateNote, useMoney } from "./money";
import { BookingRates } from "./rates";
import { HotelShell } from "./shell";

type Name = { first: string; last: string };
const blank: Name = { first: "", last: "" };
const join = (name: Name) => `${name.first.trim()} ${name.last.trim()}`.trim();

export function BookingForm({
  initial,
}: {
  initial: { arrival?: string; departure?: string; adults?: number; room?: string };
}) {
  const { t, language, currency, rooms, seasons, settings } = useHotel();
  const money = useMoney();
  const submit = useServerFn(submitBooking);
  const verify = useServerFn(checkEmail);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [copied, setCopied] = useState(false);
  const [emailed, setEmailed] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [arrival, setArrival] = useState(initial.arrival ?? "");
  const [departure, setDeparture] = useState(initial.departure ?? "");
  const [adults, setAdults] = useState(initial.adults ?? 2);
  const [childAges, setChildAges] = useState<string[]>([]);
  const [room, setRoom] = useState(
    rooms.some((r) => r.id === initial.room)
      ? initial.room!
      : rooms.some((r) => r.id === "garden")
        ? "garden"
        : (rooms[0]?.id ?? ""),
  );
  const [board, setBoard] = useState<"DP" | "ALL_INCLUSIVE_SOFT">("DP");
  const [extras, setExtras] = useState("");
  const [promo, setPromo] = useState("");
  const [lead, setLead] = useState<Name>(blank);
  const [companions, setCompanions] = useState<Name[]>([]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState<CountryCode | "">("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const others = Array.from(
    { length: Math.max(0, Math.min(adults, 20) - 1) },
    (_, i) => companions[i] ?? blank,
  );
  const nights = arrival && departure ? nightsBetween(arrival, departure) : 0;
  const selected = rooms.find((r) => r.id === room);
  const roomName = selected ? t(selected.name) : room;
  const closedMessage = !settings.site.bookingOpen
    ? t([
        "Online booking requests are paused. Please contact reservations.",
        "Les demandes en ligne sont suspendues. Contactez les réservations.",
        "طلبات الحجز عبر الموقع متوقفة مؤقتاً. يرجى الاتصال بقسم الحجوزات.",
      ])
    : stoppedBy(settings.stopSales, room, arrival, departure)
      ? t([
          "This room is not available for these dates. Choose other dates or another room.",
          "Cette chambre n’est pas disponible à ces dates. Choisissez d’autres dates ou une autre chambre.",
          "هذه الغرفة غير متاحة في هذه التواريخ. اختاروا تواريخ أو غرفة أخرى.",
        ])
      : "";
  const labels = [
    t(["Your stay", "Votre séjour", "إقامتكم"]),
    t(["Preferences", "Préférences", "التفضيلات"]),
    t(["Guest details", "Vos coordonnées", "بيانات الضيوف"]),
    t(["Review", "Vérification", "المراجعة"]),
  ];
  const estimate = stayEstimate(
    arrival,
    departure,
    adults,
    childAges.length,
    room,
    board,
    seasons,
    settings.offers,
  );
  const accommodation = estimate && "total" in estimate ? (estimate.total ?? null) : null;
  const tax =
    country && nights > 0
      ? touristTaxFor({
          arrival,
          departure,
          adults,
          childAges: childAges.map(Number),
          country: countryName(country),
        }).amount
      : null;

  const input = (id: string): BookingInput => ({
    id,
    arrival,
    departure,
    adults,
    child_ages: childAges.map(Number),
    room_preference: room,
    board_preference: board,
    extras,
    promo_code: promo,
    guest_name: join(lead),
    other_adults: others.map(join),
    email,
    phone,
    country,
    consent: true,
    language,
    display_currency: currency,
    website: honeypot,
  });

  const emailMessage = (problem: EmailProblem) =>
    problem.reason === "typo"
      ? t([
          `Did you mean ${problem.suggestion}?`,
          `Vouliez-vous dire ${problem.suggestion} ?`,
          `هل تقصدون ${problem.suggestion}؟`,
        ])
      : problem.reason === "disposable"
        ? t([
            "Temporary email addresses are not accepted.",
            "Les adresses email temporaires ne sont pas acceptées.",
            "لا تُقبل عناوين البريد المؤقتة.",
          ])
        : t([
            "This email domain cannot receive mail. Check the address.",
            "Ce domaine ne peut pas recevoir d’email. Vérifiez l’adresse.",
            "هذا النطاق لا يستقبل البريد. تحققوا من العنوان.",
          ]);

  async function next(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (step === 0 && (nights <= 0 || arrival < localDate())) {
      return setError(
        t([
          "Choose a future or current arrival and a later departure.",
          "Choisissez une arrivée actuelle ou future et un départ ultérieur.",
          "اختاروا وصولاً اليوم أو لاحقاً ومغادرة بعده.",
        ]),
      );
    }
    if (!settings.site.bookingOpen || (step >= 1 && closedMessage)) return setError(closedMessage);
    if (step === 2) {
      if ([lead, ...others].some((n) => !n.first.trim() || !n.last.trim()))
        return setError(
          t([
            "Enter the first and last name of every adult.",
            "Saisissez le prénom et le nom de chaque adulte.",
            "أدخلوا الاسم واللقب لكل بالغ.",
          ]),
        );
      if (!country || !fullPhone(phone, country))
        return setError(
          t([
            "Enter a valid phone number for the selected country.",
            "Saisissez un numéro valide pour le pays choisi.",
            "أدخلوا رقم هاتف صحيحاً للبلد المختار.",
          ]),
        );
      setBusy(true);
      try {
        const { problem } = await verify({ data: { email } });
        if (problem) return setError(emailMessage(problem));
      } catch {
        // Submission checks again.
      } finally {
        setBusy(false);
      }
    }
    if (step < 3) return setStep(step + 1);
    if (!consent) return;
    const id = requestId || crypto.randomUUID();
    setRequestId(id);
    const parsed = bookingSchema.safeParse(input(id));
    if (!parsed.success)
      return setError(
        t([
          "Check your dates, names and contact details.",
          "Vérifiez les dates, les noms et les coordonnées.",
          "تحققوا من التواريخ والأسماء وبيانات الاتصال.",
        ]),
      );
    setBusy(true);
    try {
      // The server validates the raw form again, including the country code.
      const result = await submit({ data: input(id) });
      if (result.ok) {
        setEmailed(result.emailed);
        setReference(result.reference);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else
        setError(
          result.error === "email"
            ? t([
                "Check your email address: it cannot receive our messages.",
                "Vérifiez votre email : il ne peut pas recevoir nos messages.",
                "تحققوا من بريدكم: لا يمكنه استقبال رسائلنا.",
              ])
            : result.error === "closed"
              ? t([
                  "These dates are no longer open for this room.",
                  "Ces dates ne sont plus ouvertes pour cette chambre.",
                  "لم تعد هذه التواريخ متاحة لهذه الغرفة.",
                ])
              : t([
                  "Unable to save. Check dates or try again in a minute.",
                  "Enregistrement impossible. Vérifiez les dates ou réessayez dans une minute.",
                  "تعذر الحفظ. تحققوا من التواريخ أو أعيدوا المحاولة بعد دقيقة.",
                ]),
        );
    } catch {
      setError(
        t([
          "Unable to save your request. Please try again.",
          "Impossible d’enregistrer votre demande. Réessayez.",
          "تعذر حفظ الطلب. أعيدوا المحاولة.",
        ]),
      );
    } finally {
      setBusy(false);
    }
  }

  const photo = selected?.photos[0];
  const recap = (
    <div className="stay-summary">
      {photo && <img className="summary-photo" src={photo.src} alt={t(photo.alt)} />}
      <h2>{t(["Your stay request", "Votre demande de séjour", "طلب إقامتكم"])}</h2>
      <p>
        <CalendarDays size={15} />
        {arrival || "—"} → {departure || "—"}
      </p>
      <p>{nights > 0 ? `${nights} ${t(["nights", "nuits", "ليالٍ"])}` : "—"}</p>
      <p>
        {adults} {t(["adults", "adultes", "بالغين"])} · {childAges.length}{" "}
        {t(["children / infants", "enfants / bébés", "أطفال / رضع"])}
      </p>
      {room && <p>{roomName}</p>}
      <BookingRates
        arrival={arrival}
        departure={departure}
        adults={adults}
        children={childAges.length}
        room={room}
        board={board}
      />
      <p className="dialog-footnote">
        <ShieldCheck size={16} />
        {t([
          "No payment. No confirmed room.",
          "Aucun paiement. Aucune chambre confirmée.",
          "لا دفع. لا غرفة مؤكدة.",
        ])}
      </p>
    </div>
  );

  const nameFields = (name: Name, set: (value: Name) => void, who: string, auto: boolean) => (
    <fieldset className="guest-name dialog-full" key={who}>
      <legend>{who}</legend>
      <label>
        {t(["First name", "Prénom", "الاسم"])}
        <input
          required
          minLength={1}
          maxLength={50}
          autoComplete={auto ? "given-name" : "off"}
          value={name.first}
          onChange={(e) => set({ ...name, first: e.target.value })}
        />
      </label>
      <label>
        {t(["Last name", "Nom", "اللقب"])}
        <input
          required
          minLength={1}
          maxLength={49}
          autoComplete={auto ? "family-name" : "off"}
          value={name.last}
          onChange={(e) => set({ ...name, last: e.target.value })}
        />
      </label>
    </fieldset>
  );
  const change = (to: number) => (
    <button type="button" className="review-change" onClick={() => setStep(to)}>
      {t(["Change", "Modifier", "تغيير"])}
    </button>
  );

  return (
    <HotelShell>
      <main>
        <section className="page-heading booking-heading">
          <span className="section-kicker">Nahrawess · Hammamet</span>
          <h1>{t(["Your stay at Nahrawess", "Votre séjour à Nahrawess", "إقامتكم في نهراوس"])}</h1>
          <p>
            {t([
              "Booking request · subject to hotel review",
              "Demande de séjour · sous réserve de validation par l’hôtel",
              "طلب إقامة · يخضع لمراجعة الفندق",
            ])}
          </p>
        </section>
        {reference ? (
          <div className="page-body">
            <div className="submission-success" role="status">
              <span className="success-mark">
                <Check size={34} />
              </span>
              <h2>{t(["Booking request sent", "Demande envoyée", "تم إرسال الطلب"])}</h2>
              <div className="reference-box">
                <small>{t(["Booking reference", "Référence", "المرجع"])}</small>
                <strong dir="ltr">{reference}</strong>
                <button
                  type="button"
                  aria-label={t(["Copy reference", "Copier la référence", "نسخ المرجع"])}
                  onClick={() => {
                    void navigator.clipboard?.writeText(reference).then(() => setCopied(true));
                  }}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <p>
                {emailed
                  ? t([
                      "Your booking is pending confirmation. We emailed you the details; check your spam folder if you do not see them. No payment has been taken.",
                      "Votre réservation est en attente de confirmation. Nous vous avons envoyé les détails par email ; vérifiez vos spams si besoin. Aucun paiement prélevé.",
                      "حجزكم بانتظار التأكيد. أرسلنا التفاصيل إلى بريدكم؛ تحققوا من البريد غير المرغوب. لم يُحصّل أي دفع.",
                    ])
                  : t([
                      "Your booking is pending confirmation. It is saved, but we could not send the email, so please keep this reference. No payment has been taken.",
                      "Votre réservation est en attente de confirmation. Elle est enregistrée, mais l’email n’a pas pu être envoyé : conservez cette référence. Aucun paiement prélevé.",
                      "حجزكم بانتظار التأكيد. تم حفظه لكن تعذر إرسال البريد، لذا احتفظوا بالمرجع. لم يُحصّل أي دفع.",
                    ])}
              </p>
              <Button asChild>
                <Link to="/">
                  {t(["Back to home", "Retour à l’accueil", "العودة إلى الرئيسية"])}
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="booking-layout">
            <div>
              <ol className="booking-steps">
                {labels.map((label, i) => (
                  <li
                    key={label}
                    aria-current={step === i ? "step" : undefined}
                    className={step === i ? "current" : step > i ? "complete" : ""}
                  >
                    <span>{step > i ? <Check size={14} /> : i + 1}</span>
                    {label}
                  </li>
                ))}
              </ol>
              <form className="hotel-form booking-wizard" onSubmit={next}>
                <h2>{labels[step]}</h2>
                {step === 0 && (
                  <div className="dialog-fields">
                    <label>
                      {t(["Arrival", "Arrivée", "الوصول"])}
                      <input
                        aria-label="Arrival"
                        required
                        type="date"
                        min={localDate()}
                        value={arrival}
                        onChange={(e) => setArrival(e.target.value)}
                      />
                    </label>
                    <label>
                      {t(["Departure", "Départ", "المغادرة"])}
                      <input
                        aria-label="Departure"
                        required
                        type="date"
                        min={arrival || undefined}
                        value={departure}
                        onChange={(e) => setDeparture(e.target.value)}
                      />
                    </label>
                    <label>
                      {t(["Adults", "Adultes", "البالغون"])}
                      <input
                        aria-label="Adults"
                        type="number"
                        min={1}
                        max={20}
                        required
                        value={adults}
                        onChange={(e) => setAdults(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      {t(["Children / infants", "Enfants / bébés", "الأطفال / الرضع"])}
                      <select
                        aria-label="Children"
                        value={childAges.length}
                        onChange={(e) =>
                          setChildAges(
                            Array.from(
                              { length: Number(e.target.value) },
                              (_, i) => childAges[i] ?? "",
                            ),
                          )
                        }
                      >
                        {Array.from({ length: 21 }, (_, i) => (
                          <option key={i} value={i}>
                            {i}
                          </option>
                        ))}
                      </select>
                    </label>
                    {childAges.map((age, i) => (
                      <label key={i}>
                        {t(["Child", "Enfant", "طفل"])} {i + 1} ·{" "}
                        {t(["age at arrival", "âge à l’arrivée", "العمر عند الوصول"])}
                        <input
                          aria-label={`Child ${i + 1} age`}
                          type="number"
                          required
                          min={0}
                          max={17}
                          value={age}
                          onChange={(e) =>
                            setChildAges(childAges.map((a, j) => (j === i ? e.target.value : a)))
                          }
                        />
                      </label>
                    ))}
                  </div>
                )}
                {step === 1 && (
                  <>
                    <p className="dialog-description mb-6">
                      {t([
                        "Choose your room and board. Preferences are subject to hotel confirmation. Five Senses appointments are separate.",
                        "Choisissez votre chambre et formule. Préférences sous réserve de confirmation par l’hôtel. Five Senses reste indépendant.",
                        "اختاروا الغرفة ونظام الإقامة. التفضيلات تخضع لتأكيد الفندق. مواعيد فايف سينسز مستقلة.",
                      ])}
                    </p>
                    <div className="dialog-fields">
                      <label>
                        {t(["Room", "Chambre", "الغرفة"])}
                        <select
                          aria-label="Room preference"
                          value={room}
                          onChange={(e) => setRoom(e.target.value)}
                        >
                          {rooms.map((r) => (
                            <option value={r.id} key={r.id}>
                              {t(r.name)}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {t(["Board arrangement", "Formule de séjour", "نظام الإقامة"])}
                        <select
                          aria-label="Board arrangement"
                          value={board}
                          onChange={(e) =>
                            setBoard(e.target.value === "DP" ? "DP" : "ALL_INCLUSIVE_SOFT")
                          }
                        >
                          <option value="DP">
                            {t(["DP · Half board", "DP · Demi-pension", "DP · نصف إقامة"])}
                          </option>
                          <option value="ALL_INCLUSIVE_SOFT">
                            {t(["All Inclusive Soft", "All Inclusive Soft", "شامل كلياً سوفت"])}
                          </option>
                        </select>
                      </label>
                      <label>
                        {t([
                          "Promotion code (optional)",
                          "Code promotionnel (facultatif)",
                          "رمز العرض (اختياري)",
                        ])}
                        <input
                          aria-label="Promotion code"
                          value={promo}
                          maxLength={50}
                          onChange={(e) => setPromo(e.target.value)}
                        />
                      </label>
                      <label className="dialog-full">
                        {t([
                          "Special requests (optional)",
                          "Demandes particulières (facultatif)",
                          "طلبات خاصة (اختياري)",
                        ])}
                        <textarea
                          aria-label="Additional requests"
                          value={extras}
                          maxLength={2000}
                          rows={4}
                          onChange={(e) => setExtras(e.target.value)}
                        />
                      </label>
                    </div>
                  </>
                )}
                {step === 2 && (
                  <div className="dialog-fields">
                    {nameFields(
                      lead,
                      setLead,
                      t(["Adult 1 (main guest)", "Adulte 1 (titulaire)", "البالغ 1 (صاحب الحجز)"]),
                      true,
                    )}
                    {others.map((name, i) =>
                      nameFields(
                        name,
                        (value) => setCompanions(others.map((n, j) => (j === i ? value : n))),
                        `${t(["Adult", "Adulte", "البالغ"])} ${i + 2}`,
                        false,
                      ),
                    )}
                    <label className="dialog-full">
                      {t(["Email address", "Adresse email", "البريد الإلكتروني"])}
                      <input
                        aria-label="Email address"
                        required
                        type="email"
                        autoComplete="email"
                        value={email}
                        maxLength={255}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                    <CountryAndPhone
                      country={country}
                      phone={phone}
                      onCountry={setCountry}
                      onPhone={setPhone}
                    />
                  </div>
                )}
                {step === 3 && (
                  <>
                    <div className="review-block">
                      <h3>{t(["Stay", "Séjour", "الإقامة"])}</h3>
                      {change(0)}
                      <p>
                        {arrival} → {departure} · {nights} {t(["nights", "nuits", "ليالٍ"])}
                        <br />
                        {roomName} ·{" "}
                        {board === "DP"
                          ? t(["Half board", "Demi-pension", "نصف إقامة"])
                          : "All Inclusive Soft"}
                        {childAges.length > 0 && (
                          <>
                            <br />
                            {t(["Child ages", "Âges des enfants", "أعمار الأطفال"])}:{" "}
                            {childAges.join(", ")}
                          </>
                        )}
                      </p>
                    </div>
                    <div className="review-block">
                      <h3>{t(["Guests", "Voyageurs", "الضيوف"])}</h3>
                      {change(2)}
                      <p>
                        {[lead, ...others].map(join).join(", ")}
                        <br />
                        {email}
                        <br />
                        <span dir="ltr">{country && fullPhone(phone, country)}</span>
                        <br />
                        {country && countryName(country, language)}
                      </p>
                    </div>
                    {(extras || promo) && (
                      <div className="review-block">
                        <h3>{t(["Requests", "Demandes", "الطلبات"])}</h3>
                        {change(1)}
                        <p>
                          {extras}
                          {promo && (
                            <>
                              <br />
                              {t(["Promotion code", "Code promotionnel", "رمز العرض"])}: {promo} (
                              {t(["not yet applied", "non appliqué", "لم يُطبق بعد"])})
                            </>
                          )}
                        </p>
                      </div>
                    )}
                    <dl className="price-breakdown">
                      <dt>
                        {t([
                          "Accommodation (VAT included)",
                          "Hébergement (TVA incluse)",
                          "الإقامة (شاملة الضريبة)",
                        ])}
                      </dt>
                      <dd>
                        {accommodation === null
                          ? t(["Hotel quotation", "Sur devis", "بعرض من الفندق"])
                          : money.format(accommodation)}
                      </dd>
                      <dt>{t(["Tourist tax", "Taxe de séjour", "ضريبة الإقامة"])}</dt>
                      <dd>{tax === null ? "—" : money.format(tax)}</dd>
                      <dt>{t(["Invoice stamp", "Timbre fiscal", "الطابع الجبائي"])}</dt>
                      <dd>{money.format(invoiceFee)}</dd>
                      {accommodation !== null && tax !== null && (
                        <>
                          <dt className="total">
                            {t(["Estimated total", "Total estimé", "المجموع التقديري"])}
                          </dt>
                          <dd className="total">
                            {money.format(accommodation + tax + invoiceFee)}
                          </dd>
                        </>
                      )}
                    </dl>
                    <RateNote />
                    <p className="dialog-footnote">
                      {t([
                        "This is an estimate. The hotel confirms the final price. Extras are not included, and no payment is taken now.",
                        "Ceci est une estimation. L’hôtel confirme le prix final. Extras non inclus, aucun paiement maintenant.",
                        "هذا تقدير. يؤكد الفندق السعر النهائي. الإضافات غير مشمولة ولا دفع الآن.",
                      ])}
                    </p>
                    <label className="consent">
                      <input
                        aria-label="Consent to storage"
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                      />
                      {t([
                        "I agree to have these details stored to handle my request. This is not a confirmed booking.",
                        "J’accepte l’enregistrement de ces données pour traiter ma demande. Ceci n’est pas une réservation confirmée.",
                        "أوافق على حفظ البيانات لمعالجة طلبي. هذا ليس حجزاً مؤكداً.",
                      ])}
                    </label>
                    <Link className="text-primary text-xs underline" to="/privacy">
                      {t([
                        "Privacy information",
                        "Informations de confidentialité",
                        "معلومات الخصوصية",
                      ])}
                    </Link>
                  </>
                )}
                <label className="honeypot" aria-hidden="true">
                  Website
                  <input
                    value={honeypot}
                    tabIndex={-1}
                    autoComplete="off"
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </label>
                {closedMessage && !error && (
                  <p role="status" className="form-error">
                    {closedMessage}
                  </p>
                )}
                {error && (
                  <p role="alert" className="form-error">
                    {error}
                  </p>
                )}
                <div className="wizard-actions">
                  {step > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        setStep(step - 1);
                        setError("");
                      }}
                    >
                      <ArrowLeft size={15} />
                      {t(["Back", "Retour", "رجوع"])}
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button type="submit" disabled={busy}>
                    {busy
                      ? t(["Please wait…", "Patientez…", "يرجى الانتظار…"])
                      : step === 3
                        ? t(["Send booking request", "Envoyer la demande", "إرسال طلب الإقامة"])
                        : t(["Continue", "Continuer", "متابعة"])}
                    <ArrowRight size={15} />
                  </Button>
                </div>
              </form>
            </div>
            <aside>{recap}</aside>
          </div>
        )}
      </main>
    </HotelShell>
  );
}
