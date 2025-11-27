"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format, addHours } from "date-fns";
import {
  DayTableView,
  type AdminReservation,
  type AdminTable,
} from "./DayTableView";
import {
  CLOSING_HOUR,
  OPENING_HOUR,
  RESERVATION_DURATION_HOURS,
} from "@/lib/config";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  personCount: 2,
};

type SerializedReservation = Omit<AdminReservation, "startTime" | "endTime"> & {
  startTime: string;
  endTime: string;
};

type Props = {
  initialTables: AdminTable[];
  initialReservations: SerializedReservation[];
  initialDate: string;
};

export function AdminDashboard({
  initialTables,
  initialReservations,
  initialDate,
}: Props) {
  const [tables] = useState(initialTables);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [reservations, setReservations] = useState<AdminReservation[]>(
    deserializeReservations(initialReservations)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{
    tableId: number;
    startTime: Date;
  } | null>(null);
  const [selectedReservation, setSelectedReservation] =
    useState<AdminReservation | null>(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const selectedTable = useMemo(() => {
    if (!selectedSlot) return null;
    return tables.find((table) => table.id === selectedSlot.tableId) ?? null;
  }, [selectedSlot, tables]);

  const fetchReservations = useCallback(async () => {
    setIsLoading(true);
    setPanelError(null);
    try {
      const response = await fetch(`/api/reservations?date=${selectedDate}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Reservierungen konnten nicht geladen werden.");
      }
      const data = (await response.json()) as Array<SerializedReservation>;
      setReservations(deserializeReservations(data));
    } catch (error) {
      console.error(error);
      setPanelError(
        error instanceof Error ? error.message : "Unbekannter Fehler beim Laden."
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const id = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleSlotSelect = (tableId: number, slotStart: Date) => {
    const targetTable = tables.find((table) => table.id === tableId);
    const safeCount = Math.min(
      targetTable?.capacity ?? formState.personCount,
      formState.personCount
    );
    setSelectedReservation(null);
    setSelectedSlot({ tableId, startTime: slotStart });
    setFormState({ ...EMPTY_FORM, personCount: safeCount });
    setPanelError(null);
  };

  const handleReservationClick = (reservation: AdminReservation) => {
    setSelectedSlot(null);
    setPanelError(null);
    setSelectedReservation(reservation);
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSlot) return;
    if (!selectedTable) {
      setPanelError("Tisch existiert nicht mehr.");
      return;
    }
    if (formState.personCount > selectedTable.capacity) {
      setPanelError("Mehr Personen als Plätze am Tisch.");
      return;
    }

    setPanelError(null);
    const payload = {
      tableId: selectedSlot.tableId,
      startTime: selectedSlot.startTime.toISOString(),
      personCount: formState.personCount,
      firstName: formState.firstName,
      lastName: formState.lastName,
      phone: formState.phone,
      email: formState.email,
    };

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Reservierung konnte nicht gespeichert werden.");
      }
      setToast("Reservierung gespeichert.");
      setSelectedSlot(null);
      setFormState({ ...EMPTY_FORM });
      await fetchReservations();
    } catch (error) {
      console.error(error);
      setPanelError(error instanceof Error ? error.message : "Fehler beim Speichern.");
    }
  };

  const handleDelete = async (reservationId: number) => {
    if (!window.confirm("Reservierung wirklich löschen?")) {
      return;
    }
    try {
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Löschen fehlgeschlagen.");
      }
      setToast("Reservierung gelöscht.");
      setSelectedReservation(null);
      await fetchReservations();
    } catch (error) {
      console.error(error);
      setPanelError(error instanceof Error ? error.message : "Löschen fehlgeschlagen.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  };

  const panelTitle = selectedReservation
    ? `Reservierung ${format(selectedReservation.startTime, "HH:mm")}`
    : selectedSlot
    ? `Neuer Slot ${format(selectedSlot.startTime, "HH:mm")}`
    : "Aktionen";

  const panelTableName = selectedReservation
    ? tables.find((table) => table.id === selectedReservation.tableId)?.name
    : selectedTable?.name;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-amber-700">
            Wirtshaus Metzenhof
          </p>
          <h1 className="text-3xl font-semibold text-stone-900">
            Reservierungen verwalten
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setSelectedSlot(null);
              setSelectedReservation(null);
            }}
            className="rounded-2xl border border-stone-200 px-4 py-2 text-sm text-stone-800 focus:border-amber-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={fetchReservations}
            className="rounded-2xl border border-stone-200 px-4 py-2 text-sm text-stone-700 hover:border-amber-600"
          >
            Aktualisieren
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-2xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Logout
          </button>
        </div>
      </header>

      {toast && (
        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          {isLoading && (
            <p className="mb-3 text-sm text-stone-500">Lade Reservierungen ...</p>
          )}
          <DayTableView
            date={new Date(`${selectedDate}T00:00:00`)}
            tables={tables}
            reservations={reservations}
            openingHour={OPENING_HOUR}
            closingHour={CLOSING_HOUR}
            onSlotSelect={handleSlotSelect}
            onReservationClick={handleReservationClick}
          />
        </div>

        <aside className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-xs uppercase tracking-[0.4em] text-amber-600">
            {panelTitle}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-900">
            {panelTableName ? `Tisch ${panelTableName}` : "Details"}
          </h2>

          <div className="mt-4 text-sm text-stone-500">
            {selectedSlot && selectedTable && (
              <p>
                {format(selectedSlot.startTime, "EEE, dd.MM.yyyy")} ·{" "}
                {format(selectedSlot.startTime, "HH:mm")} –{" "}
                {format(
                  addHours(selectedSlot.startTime, RESERVATION_DURATION_HOURS),
                  "HH:mm"
                )}{" "}
                Uhr
              </p>
            )}
            {selectedReservation && (
              <p>
                Tisch {tables.find((table) => table.id === selectedReservation.tableId)?.name ?? "?"} ·
                {" "}
                {format(selectedReservation.startTime, "dd.MM.yyyy HH:mm")} –
                {" "}
                {format(selectedReservation.endTime, "HH:mm")} Uhr
              </p>
            )}
          </div>

          {panelError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {panelError}
            </p>
          )}

          {selectedSlot ? (
            <form className="mt-6 space-y-4" onSubmit={handleCreate}>
              <div className="grid gap-4 md:grid-cols-2">
                <InputField
                  label="Vorname"
                  value={formState.firstName}
                  onChange={(value) => setFormState((prev) => ({ ...prev, firstName: value }))}
                />
                <InputField
                  label="Nachname"
                  value={formState.lastName}
                  onChange={(value) => setFormState((prev) => ({ ...prev, lastName: value }))}
                />
              </div>
              <InputField
                label="Telefon"
                value={formState.phone}
                onChange={(value) => setFormState((prev) => ({ ...prev, phone: value }))}
                type="tel"
              />
              <InputField
                label="E-Mail"
                value={formState.email}
                onChange={(value) => setFormState((prev) => ({ ...prev, email: value }))}
                type="email"
              />
              <label className="block text-sm font-medium text-stone-600">
                Personen
                <input
                  type="number"
                  min={1}
                  max={selectedTable?.capacity ?? 10}
                  value={formState.personCount}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    if (Number.isNaN(nextValue)) {
                      return;
                    }
                    const max = selectedTable?.capacity ?? 12;
                    const clamped = Math.min(Math.max(1, nextValue), max);
                    setFormState((prev) => ({
                      ...prev,
                      personCount: clamped,
                    }));
                  }}
                  className="mt-2 w-full rounded-2xl border border-stone-200 px-3 py-2 text-stone-800 focus:border-amber-600 focus:outline-none"
                />
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="flex-1 rounded-2xl border border-stone-200 px-4 py-2 text-sm text-stone-700"
                  onClick={() => setSelectedSlot(null)}
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white"
                >
                  Speichern
                </button>
              </div>
            </form>
          ) : selectedReservation ? (
            <div className="mt-6 space-y-4 text-sm text-stone-600">
              <p>
                {selectedReservation.firstName} {selectedReservation.lastName} ·
                {" "}
                {selectedReservation.personCount} Personen
              </p>
              <p>E-Mail: {selectedReservation.email}</p>
              <p>Telefon: {selectedReservation.phone}</p>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  className="flex-1 rounded-2xl border border-stone-200 px-4 py-2 text-sm text-stone-700"
                  onClick={() => setSelectedReservation(null)}
                >
                  Schließen
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => handleDelete(selectedReservation.id)}
                >
                  Löschen
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-stone-500">
              Slot oder Reservierung auswählen, um Details zu sehen oder eine
              Buchung anzulegen.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm font-medium text-stone-600">
      {label}
      <input
        type={type}
        className="mt-2 w-full rounded-2xl border border-stone-200 px-3 py-2 text-stone-800 focus:border-amber-600 focus:outline-none"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
    </label>
  );
}

function deserializeReservations(
  items: SerializedReservation[]
): AdminReservation[] {
  return items.map((item) => ({
    ...item,
    startTime: new Date(item.startTime),
    endTime: new Date(item.endTime),
  }));
}
