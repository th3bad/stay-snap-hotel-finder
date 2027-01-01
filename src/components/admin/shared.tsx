import { useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { publicContentQueryOptions } from "@/lib/website-content.functions";
import type { Words } from "@/components/hotel/context";

export const inputClass = "w-full rounded-md border border-input bg-card px-3 py-2 text-sm";
export const cardClass = "space-y-3 rounded-xl border border-border bg-card p-5";

/** Runs a save, reports the outcome and refreshes both the dashboard and the public site. */
export function useSave() {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const save = async (action: () => Promise<unknown>, done = "Saved") => {
    setBusy(true);
    try {
      await action();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-data"] }),
        queryClient.invalidateQueries({ queryKey: publicContentQueryOptions.queryKey }),
      ]);
      toast.success(done);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, save };
}

export function formValues(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const text = (name: string) => String(data.get(name) ?? "").trim();
  return {
    text,
    number: (name: string) => Number(text(name)),
    checked: (name: string) => data.get(name) === "on",
    list: (name: string) => data.getAll(name).map(String),
    words: (name: string) => ({
      en: text(`${name}_en`),
      fr: text(`${name}_fr`),
      ar: text(`${name}_ar`),
    }),
    file: (name: string) => {
      const value = data.get(name);
      return value instanceof File && value.size > 0 ? value : null;
    },
  };
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Trilingual(props: {
  name: string;
  label: string;
  value?: Words | undefined;
  long?: boolean;
  optional?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {(["en", "fr", "ar"] as const).map((language, index) => {
        const common = {
          name: `${props.name}_${language}`,
          defaultValue: props.value?.[index] ?? "",
          required: !props.optional,
          dir: language === "ar" ? "rtl" : "ltr",
          className: inputClass,
        };
        return (
          <Field key={language} label={`${props.label} (${language.toUpperCase()})`}>
            {props.long ? <textarea rows={3} {...common} /> : <input {...common} />}
          </Field>
        );
      })}
    </div>
  );
}

const imageTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const acceptImages = imageTypes.join(",");

export async function readImage(file: File) {
  const fileType = imageTypes.find((type) => type === file.type);
  if (!fileType) throw new Error("Use a JPEG, PNG or WebP image");
  if (file.size > 8 * 1024 * 1024) throw new Error("Image must be smaller than 8 MB");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read the file"));
    reader.readAsDataURL(file);
  });
  return { fileType, base64: dataUrl.slice(dataUrl.indexOf(",") + 1) };
}

export function Checks(props: {
  name: string;
  legend: string;
  options: readonly (readonly [string, string])[];
  selected?: readonly string[] | undefined;
}) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-xs font-medium text-muted-foreground">{props.legend}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {props.options.map(([value, label]) => (
          <label key={value} className="flex items-center gap-2">
            <input
              type="checkbox"
              name={props.name}
              value={value}
              defaultChecked={props.selected?.includes(value) ?? false}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
