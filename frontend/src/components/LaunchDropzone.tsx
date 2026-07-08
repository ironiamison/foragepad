"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { fitImageDimensions, loadImageDimensions, resolveImageSrc } from "@/lib/imagePreview";
import { ipfsToHttp } from "@/lib/metadata";

type Props = {
  value: string;
  onChange: (url: string) => void;
};

const DROP_MAX_W = 320;
const DROP_MAX_H = 220;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

export function LaunchDropzone({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const blobRef = useRef<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "note"; text: string } | null>(null);
  const [previewSize, setPreviewSize] = useState<{ width: number; height: number } | null>(null);
  const [urlInput, setUrlInput] = useState("");

  const previewSrc = value ? resolveImageSrc(value) : "";

  useEffect(() => {
    return () => {
      if (blobRef.current?.startsWith("blob:")) URL.revokeObjectURL(blobRef.current);
    };
  }, []);

  useEffect(() => {
    if (!previewSrc) {
      setPreviewSize(null);
      return;
    }

    let cancelled = false;
    loadImageDimensions(previewSrc)
      .then(({ width, height }) => {
        if (!cancelled) setPreviewSize(fitImageDimensions(width, height, DROP_MAX_W, DROP_MAX_H));
      })
      .catch(() => {
        if (!cancelled) setPreviewSize({ width: 120, height: 120 });
      });

    return () => {
      cancelled = true;
    };
  }, [previewSrc]);

  const setBlobPreview = (file: File) => {
    if (blobRef.current?.startsWith("blob:")) URL.revokeObjectURL(blobRef.current);
    const blobUrl = URL.createObjectURL(file);
    blobRef.current = blobUrl;
    onChange(blobUrl);
  };

  const upload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setMessage({ kind: "error", text: "Please choose an image file (PNG, JPG, GIF, or WebP)." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ kind: "error", text: "Max file size is 5MB." });
      return;
    }

    setBlobPreview(file);
    setUploading(true);
    setMessage(null);

    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/ipfs", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; uri?: string; error?: string };

      if (!res.ok) {
        if (res.status === 503) {
          const dataUrl = await fileToDataUrl(file);
          onChange(dataUrl);
          setMessage({
            kind: "note",
            text: "Looking good. For a permanent on-chain image, paste a hosted image link before you launch.",
          });
          return;
        }
        const raw = data.error ?? "";
        const clean = !raw || raw.trim().startsWith("{") ? "Could not upload image. Paste a hosted image URL instead." : raw;
        throw new Error(clean);
      }

      const remote = data.url ?? ipfsToHttp(data.uri!);
      onChange(remote);
      setUrlInput("");
      if (blobRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(blobRef.current);
        blobRef.current = null;
      }
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof Error ? e.message : "Upload failed" });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onFiles = (files: FileList | null) => {
    const f = files?.[0];
    if (f) upload(f);
  };

  const applyUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:", "ipfs:"].includes(parsed.protocol)) {
        setMessage({ kind: "error", text: "Image URL must be http(s) or ipfs." });
        return;
      }
      const next = trimmed.startsWith("ipfs://") ? ipfsToHttp(trimmed) : trimmed;
      onChange(next);
      setMessage(null);
      setUrlInput("");
      if (blobRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(blobRef.current);
        blobRef.current = null;
      }
    } catch {
      setMessage({ kind: "error", text: "Enter a valid image URL." });
    }
  };

  const hasImage = Boolean(previewSrc);

  return (
    <div className="launch-field">
      <div className="launch-field-head">
        <span className="launch-field-label">Logo / Image</span>
      </div>

      <div
        className={`launch-dropzone ${dragging ? "launch-dropzone-drag" : ""} ${hasImage ? "launch-dropzone-has-image" : ""}`}
        style={
          hasImage && previewSize
            ? { minHeight: previewSize.height + 56 }
            : undefined
        }
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="launch-dropzone-file"
          onChange={(e) => onFiles(e.target.files)}
        />

        <div className="launch-dropzone-content">
          {hasImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSrc}
                alt=""
                className="launch-dropzone-preview"
                style={
                  previewSize
                    ? { width: previewSize.width, height: previewSize.height }
                    : undefined
                }
              />
              <span className="launch-dropzone-change">
                {uploading ? "Uploading…" : "Click or drop to replace"}
              </span>
            </>
          ) : (
            <>
              <span className="launch-dropzone-icon">
                <Logo size={40} />
              </span>
              <p className="launch-dropzone-title">
                {uploading ? "Uploading…" : dragging ? "Drop to upload" : "Drop your token art here"}
              </p>
              <p className="launch-dropzone-hint">or click to browse · PNG, JPG, GIF, WebP</p>
              <p className="launch-dropzone-rec">512 × 512 recommended · max 5MB</p>
            </>
          )}
        </div>
      </div>

      <div className="launch-dropzone-url-row">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              applyUrl();
            }
          }}
          className="launch-input launch-dropzone-url-input"
          placeholder="Or paste image URL (https://…)"
        />
        <button type="button" className="btn btn-outline btn-sm shrink-0" onClick={applyUrl}>
          Use URL
        </button>
      </div>

      {message && (
        <p className={message.kind === "error" ? "launch-field-error" : "launch-field-note"}>{message.text}</p>
      )}
    </div>
  );
}
