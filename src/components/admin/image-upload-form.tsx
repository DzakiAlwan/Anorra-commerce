"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import {
  uploadProductImageAction,
  type UploadImageState,
} from "@/server/actions/product-images";

const LABELS = ["Tampak depan", "Tampak belakang", "Dipakai model", "Closeup", "Detail"];

type ImageUploadFormProps = {
  slug: string;
};

export function ImageUploadForm({ slug }: ImageUploadFormProps) {
  const [state, setState] = useState<UploadImageState>({ status: "idle", message: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [alts, setAlts] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const next = Array.from(event.target.files ?? []).slice(0, LABELS.length);

    setFiles(next);
    setAlts(next.map((_, index) => LABELS[index] ?? "Detail"));
    setState({ status: "idle", message: "" });
  }

  function handleAlt(index: number, value: string) {
    setAlts((current) => current.map((alt, position) => (position === index ? value : alt)));
  }

  function handleUpload() {
    if (files.length === 0) return;

    const payload = new FormData();
    payload.set("slug", slug);
    files.forEach((file) => payload.append("files", file));
    alts.forEach((alt) => payload.append("alt", alt));

    startTransition(async () => {
      const result = await uploadProductImageAction(state, payload);
      setState(result);

      if (result.status === "success") {
        setFiles([]);
        setAlts([]);
        if (inputRef.current) inputRef.current.value = "";
      }
    });
  }

  return (
    <div className="space-y-4 rounded-lg border border-line bg-surface p-4">
      <div className="space-y-2">
        <label htmlFor="files" className="text-sm font-semibold">
          Tambah gambar
        </label>
        <input
          ref={inputRef}
          id="files"
          name="files"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFiles}
          className="block w-full rounded-full border border-line bg-white p-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white"
        />
        <p className="text-xs text-zinc-500">
          Pilih beberapa gambar sekaligus (maksimal {LABELS.length}). JPG, PNG, WEBP, atau AVIF,
          maksimal 5 MB per gambar.
        </p>
      </div>

      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex flex-col gap-2 rounded-lg border border-line bg-white p-3 sm:flex-row sm:items-center"
            >
              <span className="min-w-0 flex-1 truncate text-sm text-ink">{file.name}</span>
              <input
                name="alt"
                type="text"
                maxLength={120}
                value={alts[index] ?? ""}
                onChange={(event) => handleAlt(index, event.target.value)}
                aria-label={`Deskripsi gambar ${file.name}`}
                placeholder="Contoh: dipakai model depan"
                className="w-full rounded-full border border-line px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary sm:w-56"
              />
            </li>
          ))}
        </ul>
      ) : null}

      <button
        type="button"
        disabled={pending || files.length === 0}
        onClick={handleUpload}
        className="inline-flex items-center justify-center rounded-full border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-50"
      >
        {pending ? "Mengunggah..." : "Unggah gambar"}
      </button>

      {state.status !== "idle" ? (
        <p
          role="status"
          className={
            state.status === "success"
              ? "text-sm font-medium text-primary"
              : "text-sm font-medium text-muted"
          }
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
