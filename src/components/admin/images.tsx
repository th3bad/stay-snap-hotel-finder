import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { saveSiteImage, uploadAdminImage } from "@/lib/admin.functions";
import type { AdminData, SiteImage } from "@/lib/website-content";
import {
  acceptImages,
  cardClass,
  Field,
  formValues,
  inputClass,
  readImage,
  Trilingual,
  useSave,
} from "./shared";

/** Edits an existing image, or adds a gallery photo when no image is given. */
function ImageForm({ image, nextOrder }: { image?: SiteImage; nextOrder?: number }) {
  const update = useServerFn(saveSiteImage);
  const upload = useServerFn(uploadAdminImage);
  const { busy, save } = useSave();
  return (
    <form
      className={cardClass}
      onSubmit={(event) => {
        const element = event.currentTarget;
        const form = formValues(event);
        const file = form.file("file");
        const details = {
          alt: form.words("alt"),
          sortOrder: form.number("order"),
          active: form.checked("active"),
        };
        void save(async () => {
          if (file)
            await upload({
              data: {
                target: "site",
                targetId: image?.id ?? "",
                slot: image?.slot ?? "gallery",
                ...(await readImage(file)),
                ...details,
              },
            });
          else if (image) await update({ data: { id: image.id, ...details } });
          element.reset();
        });
      }}
    >
      {image && (
        <>
          <h3 className="text-xl">{image.slot}</h3>
          <img src={image.url} alt={image.alt[0]} className="h-32 rounded object-cover" />
        </>
      )}
      <Field label={image ? "Replace photo (optional)" : "Photo"}>
        <input
          name="file"
          type="file"
          accept={acceptImages}
          required={!image}
          className={inputClass}
        />
      </Field>
      <Trilingual name="alt" label="Photo description" value={image?.alt} />
      <Field label="Order">
        <input
          name="order"
          type="number"
          min={0}
          max={10000}
          required
          defaultValue={image?.sortOrder ?? nextOrder}
          className={inputClass}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input name="active" type="checkbox" defaultChecked={image?.active ?? true} />
        Visible on website
      </label>
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : image ? "Save image" : "Add to gallery"}
      </Button>
    </form>
  );
}

export function Images({ data }: { data: AdminData }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Home page slots fall back to the original photo when hidden.
      </p>
      {data.images.map((image) => (
        <ImageForm key={image.id} image={image} />
      ))}
      <h2 className="text-2xl">New gallery photo</h2>
      <ImageForm nextOrder={data.images.filter((i) => i.slot === "gallery").length + 1} />
    </div>
  );
}
