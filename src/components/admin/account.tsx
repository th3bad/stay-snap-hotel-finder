import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { saveProfile, uploadAdminImage } from "@/lib/admin.functions";
import type { AdminData } from "@/lib/website-content";
import {
  acceptImages,
  cardClass,
  Field,
  formValues,
  inputClass,
  readImage,
  useSave,
} from "./shared";

export function Profile({ data }: { data: AdminData }) {
  const send = useServerFn(saveProfile);
  const upload = useServerFn(uploadAdminImage);
  const { busy, save } = useSave();
  const profile = data.profile;
  return (
    <form
      className={`${cardClass} max-w-lg`}
      onSubmit={(event) => {
        const form = formValues(event);
        const file = form.file("avatar");
        void save(async () => {
          await send({
            data: {
              displayName: form.text("name"),
              jobTitle: form.text("job"),
              phone: form.text("phone"),
            },
          });
          if (file)
            await upload({
              data: {
                target: "profile",
                targetId: "",
                slot: "avatar",
                ...(await readImage(file)),
                alt: { en: "Avatar", fr: "Avatar", ar: "صورة" },
                sortOrder: 0,
                active: true,
              },
            });
        });
      }}
    >
      <p className="text-sm">{data.adminEmail}</p>
      {profile?.avatarUrl && (
        <img
          src={profile.avatarUrl}
          alt="Your avatar"
          className="size-20 rounded-full object-cover"
        />
      )}
      <Field label="Display name">
        <input
          name="name"
          required
          maxLength={120}
          defaultValue={profile?.displayName}
          className={inputClass}
        />
      </Field>
      <Field label="Job title">
        <input name="job" maxLength={120} defaultValue={profile?.jobTitle} className={inputClass} />
      </Field>
      <Field label="Phone">
        <input name="phone" maxLength={50} defaultValue={profile?.phone} className={inputClass} />
      </Field>
      <Field label="New avatar">
        <input name="avatar" type="file" accept={acceptImages} className={inputClass} />
      </Field>
      <Button type="submit" disabled={busy}>
        Save profile
      </Button>
    </form>
  );
}

export function Activity({ data }: { data: AdminData }) {
  if (data.activity.length === 0) return <p>No changes recorded yet.</p>;
  return (
    <ul className="space-y-2 text-sm">
      {data.activity.map((entry) => (
        <li key={entry.id} className="border-b border-border pb-2">
          {new Date(entry.createdAt).toLocaleString("en-GB")} · {entry.action}{" "}
          {entry.entityType.replaceAll("_", " ")} ·{" "}
          {String(entry.summary["name"] ?? entry.entityId)}
          {entry.summary["reason"] && <p className="text-destructive">{entry.summary["reason"]}</p>}
        </li>
      ))}
    </ul>
  );
}
