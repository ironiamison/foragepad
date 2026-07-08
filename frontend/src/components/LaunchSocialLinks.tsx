"use client";

import { LaunchFormState } from "@/lib/types";

const FIELDS: {
  key: keyof Pick<LaunchFormState, "twitter" | "telegram" | "discord" | "github" | "gitbook" | "website">;
  label: string;
  placeholder: string;
}[] = [
  { key: "twitter", label: "X", placeholder: "https://x.com/…" },
  { key: "telegram", label: "Telegram", placeholder: "https://t.me/…" },
  { key: "discord", label: "Discord", placeholder: "https://discord.gg/…" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/…" },
  { key: "gitbook", label: "GitBook", placeholder: "https://….gitbook.io" },
  { key: "website", label: "Website", placeholder: "https://…" },
];

type Props = {
  form: LaunchFormState;
  onChange: (patch: Partial<LaunchFormState>) => void;
  embedded?: boolean;
};

export function LaunchSocialLinks({ form, onChange, embedded = false }: Props) {
  const grid = (
    <div className="launch-social-grid">
      {FIELDS.map(({ key, label, placeholder }) => (
        <label key={key} className="launch-social-field">
          <span className="launch-social-label">{label}</span>
          <input
            type="url"
            value={form[key]}
            onChange={(e) => onChange({ [key]: e.target.value })}
            className="launch-input launch-social-input"
            placeholder={placeholder}
          />
        </label>
      ))}
    </div>
  );

  if (embedded) return grid;

  return (
    <section className="launch-section">
      <p className="launch-social-heading">Social links</p>
      {grid}
    </section>
  );
}
