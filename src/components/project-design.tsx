"use client";

import { Check } from "lucide-react";
import { styles, type StyleKey } from "@/lib/studio";

export function StylePicker({ value, onChange }: { value: StyleKey; onChange: (key: StyleKey) => void }) {
  return (
    <div className="style-picker">
      <span>Оформление</span>
      <div role="group" aria-label="Оформление проекта">
        {styles.map((style) => (
          <button
            type="button"
            key={style.key}
            aria-pressed={value === style.key}
            onClick={() => onChange(style.key)}
          >
            <span style={{ background: style.color, color: style.key === "film" ? "#fff" : "#171715" }}>
              {value === style.key && <Check size={14} />}
            </span>
            {style.name}
          </button>
        ))}
      </div>
    </div>
  );
}
