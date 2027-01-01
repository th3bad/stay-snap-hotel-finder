import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { saveSettings } from "@/lib/admin.functions";
import type { AdminData } from "@/lib/website-content";
import { cardClass, formValues, Trilingual, useSave } from "./shared";

const sections = [
  ["showExperiences", "Experiences"],
  ["showSpa", "Spa"],
  ["showGallery", "Photo gallery"],
] as const;

export function Website({ data }: { data: AdminData }) {
  const send = useServerFn(saveSettings);
  const { busy, save } = useSave();
  const site = data.settings.site;
  const words = (value: { en: string; fr: string; ar: string }) =>
    [value.en, value.fr, value.ar] as const;
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        const form = formValues(event);
        void save(
          () =>
            send({
              data: {
                section: "site",
                value: {
                  bookingOpen: form.checked("bookingOpen"),
                  announcementActive: form.checked("announcementActive"),
                  announcement: form.words("announcement"),
                  heroTagline: form.words("heroTagline"),
                  heroSubtitle: form.words("heroSubtitle"),
                  showExperiences: form.checked("showExperiences"),
                  showSpa: form.checked("showSpa"),
                  showGallery: form.checked("showGallery"),
                },
              },
            }),
          "Website updated",
        );
      }}
    >
      <section className={cardClass}>
        <h2 className="text-xl">Online booking</h2>
        <label className="flex items-center gap-2 text-sm">
          <input name="bookingOpen" type="checkbox" defaultChecked={site.bookingOpen} />
          Accept booking requests from the website
        </label>
      </section>
      <section className={cardClass}>
        <h2 className="text-xl">Announcement banner</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            name="announcementActive"
            type="checkbox"
            defaultChecked={site.announcementActive}
          />
          Show the banner at the top of every page
        </label>
        <Trilingual name="announcement" label="Message" value={words(site.announcement)} optional />
      </section>
      <section className={cardClass}>
        <h2 className="text-xl">Home page</h2>
        <p className="text-sm text-muted-foreground">
          Leave a text blank to keep the website’s original wording.
        </p>
        <Trilingual name="heroTagline" label="Headline" value={words(site.heroTagline)} optional />
        <Trilingual
          name="heroSubtitle"
          label="Introduction"
          value={words(site.heroSubtitle)}
          optional
          long
        />
        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="mb-1 font-medium">Sections shown</legend>
          {sections.map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input name={key} type="checkbox" defaultChecked={site[key]} />
              {label}
            </label>
          ))}
        </fieldset>
      </section>
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save website settings"}
      </Button>
    </form>
  );
}
