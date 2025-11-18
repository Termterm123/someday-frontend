import { useCallback, useEffect, useState } from "react";

const API_BASE = "https://someday-worker.bookm1.workers.dev";

export function useGoogleTimeslots(selectedDate?: Date) {
  const [availableGoogleSlots, setAvailableGoogleSlots] = useState<Date[]>([]);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [error, setError] = useState<Error | null>(null);
  const [status, setStatus] = useState<
    "idle" | "pending" | "success" | "error"
  >("idle");

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  useEffect(() => {
    async function loadSlots() {
      try {
        setStatus("pending");

        // Если дата не задана → используем сегодня
        const dateObj = selectedDate || new Date();
        const dateString = dateObj.toISOString().split("T")[0];

        const res = await fetch(`${API_BASE}/slots?date=${dateString}`);
        const json = await res.json();

        if (!json.slots) {
          setError(new Error("Invalid API response"));
          setStatus("error");
          return;
        }

        // Преобразуем "13:00" → Date()
        const parsed = json.slots.map((t: string) => {
          const [h, m] = t.split(":").map(Number);
          const d = new Date(dateString);
          d.setHours(h);
          d.setMinutes(m);
          d.setSeconds(0);
          return d;
        });

        setAvailableGoogleSlots(parsed);
        setDurationMinutes(60); // слоты по часу
        setStatus("success");
      } catch (err: any) {
        console.error(err);
        setError(err);
        setStatus("error");
      }
    }

    loadSlots();
  }, [selectedDate]);

  return [availableGoogleSlots, durationMinutes, status, error, reset] as const;
}

