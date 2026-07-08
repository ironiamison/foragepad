"use client";

import { useRef, useState } from "react";
import { ipfsToHttp } from "@/lib/metadata";

type Props = {
  label: string;
  value: string;
  onChange: (url: string) => void;
};

export function ImageUploadField({ label, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/ipfs", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange(data.url ?? ipfsToHttp(data.uri));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const preview = value ? (value.startsWith("ipfs://") ? ipfsToHttp(value) : value) : null;

  return (
    <label className="block">
      <span className="label mb-2 block">{label}</span>
      <div className="flex gap-2">
        <input value={value} onChange={(e) => onChange(e.target.value)} className="input flex-1" placeholder="https://…" />
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} />
        <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="btn btn-outline btn-sm shrink-0">
          {uploading ? "…" : "Upload"}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="mt-3 h-14 w-14 rounded-lg object-cover" />
      )}
    </label>
  );
}
