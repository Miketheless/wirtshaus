"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { addHours, format } from "date-fns";
import { de } from "date-fns/locale";
import clsx from "clsx";
import {
  CLOSING_HOUR,
  OPENING_HOUR,
  RESERVATION_DURATION_HOURS,
} from "@/lib/config";

type Table = {
  id: number;
  name: string;
  capacity: number;
  area: string;
};

type Reservation = {
  id: number;
  tableId: number;
  startTime: Date;
  endTime: Date;
  personCount: number;
};

const DEFAULT_DATE = format(new Date(), "yyyy-MM-dd");
const DEFAULT_TIME = "18:00";

const buildTimeSlots = () => {
  const slots: string[] = [];
  for (let hour = OPENING_HOUR; hour <= CLOSING_HOUR; hour += 1) {
    const base = hour.toString().padStart(2, "0");
    if (hour + RESERVATION_DURATION_HOURS <= CLOSING_HOUR) {
      slots.push(`${base}:00`);
    }
    if (hour + RESERVATION_DURATION_HOURS + 0.5 <= CLOSING_HOUR) {
      slots.push(`${base}:30`);
    }
  }
  return slots;
};

const timeSlots = buildTimeSlots();

const formDefaults = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
};

export function ReservationFlow() {
  const [tables, setTables] = useState<Table[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [selectedTime, setSelectedTime] = useState(DEFAULT_TIME);
  const [personCount, setPersonCount] = useState(2);
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
  const [guestData, setGuestData] = useState(formDefaults);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slotStart = useMemo(() => {
    return new Date(`${selectedDate}T${selectedTime}:00`);
  }, [selectedDate, selectedTime]);

  const slotEnd = useMemo(
    () => addHours(slotStart, RESERVATION_DURATION_HOURS),
    [slotStart]
  );

  const fetchTables = useCallback(async () => {
    const response = await fetch("/api/tables", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Tische konnten nicht geladen werden.");
    }
    const data = (await response.json()) as Table[];
    setTables(data);
  }, []);

  const fetchReservations = useCallback(async () => {
    setLoadingReservations(true);
    try {
      const response = await fetch(`/api/reservations?date=${selectedDate}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Reservierungen konnten nicht geladen werden.");
      }
      const data = (await response.json()) as Array<{
        id: number;
        tableId: number;
        startTime: string;
        endTime: string;
        personCount: number;
      }>;

      setReservations(
        data.map((item) => ({
          ...item,
          startTime: new Date(item.startTime),
          endTime: new Date(item.endTime),
        }))
      );
      setError(null);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Unbekannter Fehler beim Laden der Reservierungen."
      );
    } finally {
      setLoadingReservations(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchTables().catch((err) =>
      setError(
        err instanceof Error
          ? err.message
          : "Tische konnten nicht geladen werden."
      )
    );
  }, [fetchTables]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const availableTables = useMemo(() => {
    return tables.filter((table) => {
      if (table.capacity < personCount) {
        return false;
      }
      return !reservations.some((reservation) => {
        if (reservation.tableId !== table.id) {
          return false;
        }
        return (
          reservation.startTime < slotEnd && reservation.endTime > slotStart
        );
      });
    });
  }, [tables, reservations, personCount, slotStart, slotEnd]);

  useEffect(() => {
    if (!selectedTableId) {
      return;
    }
    const isStillAvailable = availableTables.some(
      (table) => table.id === selectedTableId
    );
    if (!isStillAvailable) {
      setSelectedTableId(null);
    }
  }, [availableTables, selectedTableId]);

  const handleInputChange = (
    field: keyof typeof formDefaults,
    value: string
  ) => {
    setGuestData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedTableId) {
      setError("Bitte zuerst einen verfügbaren Tisch auswählen.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableId: selectedTableId,
          startTime: slotStart.toISOString(),
          personCount,
          ...guestData,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Reservierung fehlgeschlagen.");
      }

      setSuccessMessage(
        `Reservierung bestätigt für ${format(slotStart, "EEEE, dd.MM.yyyy", {
          locale: de,
        })} um ${format(slotStart, "HH:mm", { locale: de })}. Du erhältst gleich eine E-Mail-Bestätigung.`
      );
      setGuestData(formDefaults);
      setPersonCount(2);
      setSelectedTableId(null);
      await fetchReservations();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Reservierung fehlgeschlagen.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f2ec] pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-12">
        <header className="text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-amber-700">
            Wirtshaus Metzenhof
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-stone-900">
            Tisch online reservieren
          </h1>
          <p className="mt-4 text-stone-600">
            Wähle Datum & Uhrzeit, suche dir einen passenden Tisch aus und
            schließe deine Reservierung in wenigen Sekunden ab.
          </p>
        </header>

        <div className="mt-10 grid gap-8">
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <StepHeader step={1} title="Auswahl" description="Datum, Uhrzeit & Personen" />
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <Field label="Datum">
                <input
                  type="date"
                  min={DEFAULT_DATE}
                  value={selectedDate}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setSelectedTableId(null);
                  }}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                />
              </Field>
              <Field label="Uhrzeit">
                <select
                  value={selectedTime}
                  onChange={(event) => {
                    setSelectedTime(event.target.value);
                    setSelectedTableId(null);
                  }}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Personen">
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={personCount}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    if (Number.isNaN(nextValue)) {
                      return;
                    }
                    const clamped = Math.min(Math.max(1, nextValue), 10);
                    setPersonCount(clamped);
                    setSelectedTableId(null);
                  }}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                />
              </Field>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <StepHeader
              step={2}
              title="Verfügbare Tische"
              description="Wähle einen passenden Tisch für deinen Slot"
            />
            {loadingReservations ? (
              <p className="mt-6 text-sm text-stone-500">Wir prüfen die Verfügbarkeit ...</p>
            ) : tables.length === 0 ? (
              <p className="mt-6 text-sm text-stone-500">
                Noch keine Tische geladen. Bitte aktualisiere die Seite.
              </p>
            ) : availableTables.length > 0 ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {availableTables.map((table) => (
                  <button
                    type="button"
                    key={table.id}
                    onClick={() => setSelectedTableId(table.id)}
                    className={clsx(
                      "flex flex-col rounded-2xl border-2 p-4 text-left transition",
                      selectedTableId === table.id
                        ? "border-amber-600 bg-amber-50"
                        : "border-stone-100 hover:border-amber-200"
                    )}
                  >
                    <span className="text-lg font-semibold text-stone-900">
                      Tisch {table.name}
                    </span>
                    <span className="text-sm text-stone-500">
                      Bis zu {table.capacity} Personen · Bereich {table.area}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm text-stone-500">
                Für diesen Zeitraum ist aktuell kein Tisch frei. Bitte wähle einen
                anderen Slot.
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <StepHeader
              step={3}
              title="Kontaktdaten"
              description="Fast geschafft – wer reserviert?"
            />
            <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Vorname">
                  <input
                    type="text"
                    required
                    value={guestData.firstName}
                    onChange={(event) => handleInputChange("firstName", event.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                  />
                </Field>
                <Field label="Nachname">
                  <input
                    type="text"
                    required
                    value={guestData.lastName}
                    onChange={(event) => handleInputChange("lastName", event.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                  />
                </Field>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Telefonnummer">
                  <input
                    type="tel"
                    required
                    value={guestData.phone}
                    onChange={(event) => handleInputChange("phone", event.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                  />
                </Field>
                <Field label="E-Mail">
                  <input
                    type="email"
                    required
                    value={guestData.email}
                    onChange={(event) => handleInputChange("email", event.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-stone-900 focus:border-amber-600 focus:outline-none"
                  />
                </Field>
              </div>

              {selectedTableId && (
                <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-900">
                  Reservierung für Tisch {tables.find((table) => table.id === selectedTableId)?.name} am
                  {" "}
                  {format(slotStart, "EEEE, dd.MM.yyyy", { locale: de })} von
                  {" "}
                  {format(slotStart, "HH:mm", { locale: de })} bis {format(slotEnd, "HH:mm", { locale: de })} Uhr.
                </div>
              )}

              {error && (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}
              {successMessage && (
                <p className="text-sm text-emerald-600" role="status">
                  {successMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={!selectedTableId || isSubmitting}
                className={clsx(
                  "mt-2 inline-flex w-full items-center justify-center rounded-2xl bg-amber-700 px-6 py-3 text-base font-semibold text-white transition",
                  (!selectedTableId || isSubmitting) && "opacity-60"
                )}
              >
                {isSubmitting ? "Reservierung wird gespeichert ..." : "Jetzt reservieren"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-sm font-medium text-stone-700">
      <span className="mb-2 block text-xs uppercase tracking-wide text-stone-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function StepHeader({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-amber-600">
          Schritt {step}
        </p>
        <h2 className="text-2xl font-semibold text-stone-900">{title}</h2>
      </div>
      <p className="text-sm text-stone-500">{description}</p>
    </div>
  );
}
