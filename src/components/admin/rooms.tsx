import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { removeRoomPhoto, saveRoom, saveRoomPhoto, uploadAdminImage } from "@/lib/admin.functions";
import type { AdminData, AdminRoom } from "@/lib/website-content";
import type { RoomPhoto } from "@/lib/hotel-facts";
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

function RoomFields({ room }: { room?: AdminRoom }) {
  const send = useServerFn(saveRoom);
  const { busy, save } = useSave();
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        const form = formValues(event);
        void save(() =>
          send({
            data: {
              id: room?.id ?? form.text("id"),
              name: form.words("name"),
              description: form.words("description"),
              rateNote: form.words("note"),
              defaultAdults: form.number("adults"),
              source: room?.source ?? "fact-sheet",
              sortOrder: form.number("order"),
              active: form.checked("active"),
            },
          }),
        );
      }}
    >
      {!room && (
        <Field label="Room ID (lowercase letters, numbers, dashes; cannot be changed later)">
          <input name="id" required pattern="[a-z0-9\-]+" className={inputClass} />
        </Field>
      )}
      <Trilingual name="name" label="Name" value={room?.name} />
      <Trilingual name="description" label="Description" value={room?.description} long />
      <Trilingual name="note" label="Rate note" value={room?.rateNote} long />
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Default adults">
          <input
            name="adults"
            type="number"
            min={1}
            max={3}
            required
            defaultValue={room?.defaultAdults ?? 2}
            className={inputClass}
          />
        </Field>
        <Field label="Display order">
          <input
            name="order"
            type="number"
            min={0}
            max={10000}
            required
            defaultValue={room?.sortOrder ?? 100}
            className={inputClass}
          />
        </Field>
        <label className="flex items-center gap-2 py-2 text-sm">
          <input name="active" type="checkbox" defaultChecked={room?.active ?? true} />
          Visible on website
        </label>
        <Button type="submit" disabled={busy}>
          {room ? "Save room" : "Add room"}
        </Button>
      </div>
    </form>
  );
}

function Photo({ photo, order }: { photo: RoomPhoto; order: number }) {
  const send = useServerFn(saveRoomPhoto);
  const remove = useServerFn(removeRoomPhoto);
  const { busy, save } = useSave();
  return (
    <form
      className={cardClass}
      onSubmit={(event) => {
        const form = formValues(event);
        void save(() =>
          send({
            data: { id: photo.id!, alt: form.words("alt"), sortOrder: form.number("order") },
          }),
        );
      }}
    >
      <img src={photo.src} alt={photo.alt[0]} className="h-32 rounded object-cover" />
      <Trilingual name="alt" label="Photo description" value={photo.alt} />
      <Field label="Order">
        <input
          name="order"
          type="number"
          min={0}
          max={10000}
          required
          defaultValue={order}
          className={inputClass}
        />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>
          Save photo
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => {
            if (window.confirm("Remove this photo from the room?"))
              void save(() => remove({ data: { id: photo.id! } }), "Photo removed");
          }}
        >
          Remove
        </Button>
      </div>
    </form>
  );
}

function AddPhoto({ room }: { room: AdminRoom }) {
  const send = useServerFn(uploadAdminImage);
  const { busy, save } = useSave();
  return (
    <form
      className={cardClass}
      onSubmit={(event) => {
        const element = event.currentTarget;
        const form = formValues(event);
        const file = form.file("file");
        if (!file) return;
        void save(async () => {
          await send({
            data: {
              target: "room",
              targetId: room.id,
              slot: "room",
              ...(await readImage(file)),
              alt: form.words("alt"),
              sortOrder: room.photos.length + 1,
              active: true,
            },
          });
          element.reset();
        }, "Photo uploaded");
      }}
    >
      <Field label="New photo (JPEG, PNG or WebP, up to 8 MB)">
        <input name="file" type="file" accept={acceptImages} required className={inputClass} />
      </Field>
      <Trilingual name="alt" label="Photo description" />
      <Button type="submit" disabled={busy}>
        {busy ? "Uploading…" : "Upload photo"}
      </Button>
    </form>
  );
}

export function Rooms({ data }: { data: AdminData }) {
  return (
    <div className="space-y-3">
      {data.rooms.map((room) => (
        <details key={room.id} className={cardClass}>
          <summary className="cursor-pointer">
            {room.name[0]} · {room.photos.length} photos{room.active ? "" : " · hidden"}
          </summary>
          <RoomFields room={room} />
          {/* The server returns photos already sorted; position is the displayed order. */}
          {room.photos.map((photo, index) => (
            <Photo key={photo.id} photo={photo} order={index + 1} />
          ))}
          <AddPhoto room={room} />
        </details>
      ))}
      <details className={cardClass}>
        <summary className="cursor-pointer">Add a room</summary>
        <RoomFields />
      </details>
    </div>
  );
}
