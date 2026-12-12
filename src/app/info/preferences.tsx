"use client";

import { useState } from "react";
import { examples } from "@/lib/collection";
import { consentKey, saveValue, useStoredValue } from "@/lib/browser-storage";

export default function Preferences() {
  const enabled = useStoredValue(consentKey) === "accepted";
  const [status, setStatus] = useState("");
  function update(value: boolean) {
    const saved = saveValue(consentKey, value ? "accepted" : "declined");
    if (!value) examples.forEach((demo) => saveValue(`sevilfx-picks-${demo.id}`, null));
    setStatus(saved ? "Настройки сохранены" : "Локальное хранилище недоступно.");
  }
  return (
    <>
      <label className="check-label">
        <input type="checkbox" checked={enabled} onChange={(e) => update(e.target.checked)} />
        Запоминать избранное в демогалереях
      </label>
      <small role="status">{status}</small>
    </>
  );
}
