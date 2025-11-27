"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ReservationDTO, TableDTO } from "@/types/reservations";
import { describeDate, describeTime } from "@/lib/datetime";
import { buildTimeSlots, getDefaultTimeSlot, getTimeSlotConfig } from "@/lib/time-slots";

const { durationMinutes } = getTimeSlotConfig();
const defaultDate = new Date().toISOString().slice(0, 10);
const defaultTime = getDefaultTimeSlot();

type Step = 1 | 2 | 3;

type GuestForm = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
};

const initialGuest: GuestForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
};

export const BookingFlow = () => {
  const timeSlots = useMemo(() => buildTimeSlots(), []);
  const [step, setStep] = useState<Step>(1);
  const [criteria, setCriteria] = useState({ date: defaultDate, time: defaultTime, personCount: 2 });
  const [guest, setGuest] = useState(initialGuest);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [tables, setTables] = useState<TableDTO[]>([]);
  const [selectedTable, setSelectedTable] = useState<TableDTO | null>(null);
  const [submitState, setSubmitState] = useState<{ status: "idle" | "error" | "success"; message?: string }>({ status: "idle" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reservation, setReservation] = useState<ReservationDTO | null>(null);

  const startDate = new Date(`${criteria.date}T${criteria.time}:00`);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

  const fetchAvailability = async () => {
    setAvailabilityError(null);
    setSelectedTable(null);
    setReservation(null);
    setSubmitState({ status: "idle" });
    setAvailabilityLoading(true);

    try {
      const params = new URLSearchParams({
        date: criteria.date,
        time: criteria.time,
        personCount: String(criteria.personCount),
      });
      const response = await fetch(`/api/availability?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Fehler beim Laden der Verfügbarkeit");
      }
      setTables(data.tables as TableDTO[]);
      setStep(2);
      if (data.tables.length === 0) {
        setAvailabilityError("Kein Tisch verfügbar. Bitte andere Zeit wählen.");
      }
    } catch (error) {
      setAvailabilityError((error as Error).message);
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const submitReservation = async () => {
    if (!selectedTable) return;
    setSubmitState({ status: "idle" });
    setReservation(null);
    setAvailabilityError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        tableId: selectedTable.id,
        startTime: startDate.toISOString(),
        personCount: criteria.personCount,
        ...guest,
      };
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Reservierung fehlgeschlagen");
      }
      setReservation(data.reservation as ReservationDTO);
      setSubmitState({ status: "success", message: "Reservierung bestätigt" });
      setGuest(initialGuest);
    } catch (error) {
      setSubmitState({ status: "error", message: (error as Error).message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectTable = (table: TableDTO) => {
    setSelectedTable(table);
    setStep(3);
  };

  const canSubmit =
    Boolean(selectedTable) &&
    guest.firstName.trim().length > 1 &&
    guest.lastName.trim().length > 1 &&
    guest.phone.trim().length > 3 &&
    guest.email.includes("@");

  return (
    <section className="grid gap-6">
      <Card>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-500">Schritt 1</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">Wunschtermin wählen</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="text-sm font-medium text-stone-700">
            Datum
            <Input
              type="date"
              min={defaultDate}
              value={criteria.date}
              onChange={(event) => setCriteria({ ...criteria, date: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Uhrzeit
            <select
              className="mt-1 w-full rounded-xl border border-amber-200 bg-white/80 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={criteria.time}
              onChange={(event) => setCriteria({ ...criteria, time: event.target.value })}
            >
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-stone-700">
            Personen
            <Input
              type="number"
              min={1}
              max={12}
              value={criteria.personCount}
              onChange={(event) => {
                const nextValue = Math.max(1, Number(event.target.value) || 1);
                setCriteria({ ...criteria, personCount: nextValue });
              }}
            />
          </label>
        </div>
        <Button
          className="mt-6"
          onClick={fetchAvailability}
          loading={availabilityLoading}
          disabled={availabilityLoading}
        >
          Verfügbarkeit prüfen
        </Button>
        {availabilityError && <p className="mt-3 text-sm text-red-600">{availabilityError}</p>}
      </Card>

      <Card className={step >= 2 ? "opacity-100" : "opacity-50"}>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-500">Schritt 2</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">Passenden Tisch wählen</h2>
        <p className="mt-1 text-sm text-stone-600">
          {describeDate(startDate)} · {describeTime(startDate)} – {describeTime(endDate)} Uhr
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {tables.map((table) => (
            <button
              key={table.id}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                selectedTable?.id === table.id
                  ? "border-amber-600 bg-amber-50"
                  : "border-transparent bg-stone-50"
              }`}
              onClick={() => handleSelectTable(table)}
            >
              <p className="font-semibold text-stone-900">Tisch {table.name}</p>
              <p className="text-sm text-stone-600">{table.capacity} Personen · {table.area}</p>
            </button>
          ))}
          {step === 2 && tables.length === 0 && !availabilityLoading && (
            <p className="text-sm text-stone-600">Keine freien Tische für diese Auswahl.</p>
          )}
        </div>
      </Card>

      <Card className={step === 3 ? "opacity-100" : "opacity-50"}>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-500">Schritt 3</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">Gastdaten</h2>
        {selectedTable ? (
          <>
            <p className="text-sm text-stone-600">
              Tisch {selectedTable.name} · {criteria.personCount} Personen · {describeTime(startDate)} Uhr
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium text-stone-700">
                Vorname
                <Input
                  required
                  value={guest.firstName}
                  onChange={(event) => setGuest({ ...guest, firstName: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-stone-700">
                Nachname
                <Input
                  required
                  value={guest.lastName}
                  onChange={(event) => setGuest({ ...guest, lastName: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-stone-700">
                Telefon
                <Input
                  required
                  value={guest.phone}
                  onChange={(event) => setGuest({ ...guest, phone: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-stone-700">
                E-Mail
                <Input
                  type="email"
                  required
                  value={guest.email}
                  onChange={(event) => setGuest({ ...guest, email: event.target.value })}
                />
              </label>
            </div>
            <Button
              className="mt-6"
              onClick={submitReservation}
              loading={isSubmitting}
              disabled={!canSubmit || isSubmitting}
            >
              Jetzt reservieren
            </Button>
            {submitState.status === "error" && (
              <p className="mt-3 text-sm text-red-600">{submitState.message}</p>
            )}
          </>
        ) : (
          <p className="text-sm text-stone-600">Bitte zuerst einen Tisch auswählen.</p>
        )}
      </Card>

      {reservation && (
        <Card className="border-emerald-200 bg-emerald-50">
          <h3 className="text-xl font-semibold text-emerald-900">Reservierung bestätigt</h3>
          <p className="mt-1 text-sm text-emerald-800">
            Wir haben die Details an Ihre E-Mail gesendet. Bei Fragen erreichen Sie uns jederzeit telefonisch.
          </p>
          <dl className="mt-4 grid gap-2 text-sm text-emerald-900">
            <div className="flex justify-between">
              <dt>Datum</dt>
              <dd>{describeDate(new Date(reservation.startTime))}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Zeit</dt>
              <dd>
                {describeTime(new Date(reservation.startTime))} – {describeTime(new Date(reservation.endTime))}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Tisch</dt>
              <dd>{reservation.tableName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Personen</dt>
              <dd>{reservation.personCount}</dd>
            </div>
          </dl>
        </Card>
      )}
    </section>
  );
};
