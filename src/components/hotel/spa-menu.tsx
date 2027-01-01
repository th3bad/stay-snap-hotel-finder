import {
  beauty,
  couple,
  cures,
  facials,
  hammamAndWater,
  massages,
  rituals,
  spaEmail,
  spaHours,
  spaRules,
  type Price,
  type Step,
  type Treatment,
} from "@/lib/spa-menu";
import type { Words } from "./context";
import { useHotel } from "./context";

function Amount({ price }: { price: Price }) {
  return (
    <span className="spa-price" dir="ltr">
      {price[0]} DT <small>/ {price[1]} €</small>
    </span>
  );
}

function useDay() {
  const { t } = useHotel();
  return (steps: Step[]) =>
    steps
      .map((step) =>
        step.minutes
          ? `${t(step.name)} (${step.minutes} ${t(["min", "min", "دق"])})`
          : t(step.name),
      )
      .join(" + ");
}

function Rows({ items }: { items: Treatment[] }) {
  const { t } = useHotel();
  return (
    <ul className="spa-rows">
      {items.map((treatment) => (
        <li key={treatment.name[1]}>
          <div>
            <strong>{t(treatment.name)}</strong>
            {treatment.text && <p>{t(treatment.text)}</p>}
          </div>
          <div className="spa-prices">
            {treatment.options.map((option) => (
              <span key={option.price[0] + String(option.minutes)}>
                {option.minutes && <em>{`${option.minutes} ${t(["min", "min", "دق"])}`}</em>}
                {treatment.from && <em>{t(["from", "à partir de", "ابتداءً من"])}</em>}
                <Amount price={option.price} />
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

const anchors: [string, Words][] = [
  ["cures", ["Programmes", "Cures", "البرامج"]],
  ["rituals", ["Rituals", "Rituels", "الطقوس"]],
  ["massages", ["Massages", "Massages", "التدليك"]],
  ["hammam", ["Hammam & water", "Hammam & eau", "الحمام والماء"]],
  ["facials", ["Facials", "Visage", "الوجه"]],
  ["beauty", ["Beauty & hair", "Beauté & coiffure", "الجمال والشعر"]],
];

export function SpaMenu() {
  const { t } = useHotel();
  const day = useDay();
  const title = (id: string) => t(anchors.find(([key]) => key === id)![1]);
  return (
    <>
      <div className="spa-photos">
        <img src="/spa/massage.jpg" alt={t(["Massage", "Massage", "تدليك"])} loading="lazy" />
        <img
          src="/spa/ritual.jpg"
          alt={t(["Body treatment", "Soin du corps", "عناية بالجسم"])}
          loading="lazy"
        />
      </div>

      <section className="content-section">
        <h2>{t(["Opening hours, every day", "Horaires, 7 jours sur 7", "المواعيد، كل الأيام"])}</h2>
        {spaHours.map((hours) => (
          <p key={hours.times}>
            {t(hours.season)}: <span dir="ltr">{hours.times}</span>
          </p>
        ))}
        <p>
          {t(["Appointments: ", "Rendez-vous : ", "المواعيد: "])}
          <a className="underline" href={`mailto:${spaEmail}`}>
            {spaEmail}
          </a>
        </p>
      </section>

      <nav className="spa-nav" aria-label={t(["Spa menu", "Carte du spa", "قائمة السبا"])}>
        {anchors.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {t(label)}
          </a>
        ))}
      </nav>

      <section className="content-section" id="cures">
        <h2>{title("cures")}</h2>
        <p>
          {t([
            "One to six days. Open a programme to see each day.",
            "De un à six jours. Ouvrez une cure pour voir chaque journée.",
            "من يوم إلى ستة أيام. افتحوا البرنامج لرؤية تفاصيل كل يوم.",
          ])}
        </p>
        {cures.map((cure) => (
          <details className="spa-cure" key={cure.name[1]}>
            <summary>
              <strong>{t(cure.name)}</strong>
              <span>
                {t(["from", "à partir de", "ابتداءً من"])} <Amount price={cure.prices[0]!} />
              </span>
            </summary>
            <dl className="spa-days-prices">
              {cure.prices.map((price, index) => (
                <div key={index}>
                  <dt>
                    {index + 1} {t(index ? ["days", "jours", "أيام"] : ["day", "jour", "يوم"])}
                  </dt>
                  <dd>
                    <Amount price={price} />
                  </dd>
                </div>
              ))}
            </dl>
            <ol>
              {cure.days.map((steps, index) => (
                <li key={index}>
                  <b>
                    {t(["Day", "Jour", "اليوم"])} {index + 1}
                  </b>{" "}
                  {day(steps)}
                </li>
              ))}
            </ol>
          </details>
        ))}
        <div className="spa-couple">
          <h3>{t(couple.name)}</h3>
          <p>
            {t(couple.text)} {day(couple.steps)}
          </p>
          <Amount price={couple.price} />
        </div>
      </section>

      <p className="spa-gift">
        {t([
          "Buy 5 massages and the 6th is free.",
          "5 massages achetés, le 6ème est gratuit.",
          "اشتروا 5 جلسات تدليك والسادسة مجاناً.",
        ])}
      </p>

      <section className="content-section" id="rituals">
        <h2>{title("rituals")}</h2>
        <Rows items={rituals} />
      </section>
      <section className="content-section" id="massages">
        <h2>{title("massages")}</h2>
        <Rows items={massages} />
      </section>
      <section className="content-section" id="hammam">
        <h2>{title("hammam")}</h2>
        {hammamAndWater.map((group) => (
          <div key={group.title[1]}>
            <h3>{t(group.title)}</h3>
            <Rows items={group.items} />
          </div>
        ))}
      </section>
      <section className="content-section" id="facials">
        <h2>{title("facials")}</h2>
        <Rows items={facials} />
      </section>
      <section className="content-section" id="beauty">
        <h2>{title("beauty")}</h2>
        {beauty.map((group) => (
          <details className="spa-cure" key={group.title[1]}>
            <summary>
              <strong>{t(group.title)}</strong>
            </summary>
            <Rows items={group.items} />
          </details>
        ))}
      </section>
      <section className="content-section">
        <h2>{t(["Before your visit", "Avant votre visite", "قبل زيارتكم"])}</h2>
        <ul className="spa-rules">
          {spaRules.map((rule) => (
            <li key={rule[1]}>{t(rule)}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
