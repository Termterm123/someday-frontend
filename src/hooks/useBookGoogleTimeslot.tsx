import { useCallback, useState } from "react";

const API_BASE = "https://someday-worker.bookm1.workers.dev";

export function useBookGoogleTimeslot() {
  const [error, setError] = useState<Error | null>(null);
  const [status, setStatus] = useState<
    "idle" | "pending" | "success" | "error"
  >("idle");

  const reset = useCallback(() => {
    setError(null);
    setStatus("idle");
  }, []);

  const makeBooking = useCallback(
    async function ({
      timeslot,
      name,
      email,
      phone,
      note,
    }: {
      timeslot: Date;
      name: string;
      email: string;
      phone: string;
      note?: string;
    }) {
      try {
        setStatus("pending");

        // Формируем дату и время по отдельности
        const date = timeslot.toISOString().split("T")[0];
        const time = timeslot.toTimeString().slice(0, 5); // HH:MM

        const payload = {
          name,
          phone,
          date,
          time,
          comment: note || "",
        };

        const res = await fetch(`${API_BASE}/book`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();

        if (!res.ok || !json.ok) {
          setStatus("error");
          setError(new Error(`Booking error: ${JSON.stringify(json)}`));
          return;
        }

        setStatus("success");
      } catch (err: any) {
        console.error(err);
        setStatus("error");
        setError(new Error("Could not book timeslot: " + err.message));
      }
    },
    []
  );

  return [status, error, makeBooking, reset] as const;
}

