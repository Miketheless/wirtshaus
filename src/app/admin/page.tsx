"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReservationDTO, TableDTO } from "@/types/reservations";
import { AdminCalendar } from "@/components/admin/AdminCalendar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { describeDate } from "@/lib/datetime";
import { buildTimeSlots, getDefaultTimeSlot } from "@/lib/time-slots";

const defaultDate = new Date().toISOString().slice(0, 10);

export default function AdminPage() {
  const timeSlots = useMemo(() => buildTimeSlots(), []);
  const [tables, setTables] = useState<TableDTO[]>([]);
  const [reservations, setReservations] = useState<ReservationDTO[]>([]);
  const [date, setDate] = useState(defaultDate);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    tableId: "",
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    personCount: 2,
    time: getDefaultTimeSlot(),
  });

  const loadReservations = useCallback(async (selectedDate: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/reservations?date=${selectedDate}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Fehler beim Laden der Reservierungen");
      setReservations(data.reservations as ReservationDTO[]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await fetch("/api/tables");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? "Fehler beim Laden der Tische");
        setTables(data.tables as TableDTO[]);
        if (data.tables.length > 0) {
          setForm((prev) => (prev.tableId ? prev : { ...prev, tableId: data.tables[0].id }));
        }
      } catch (err) {
        setError((err as Error).message);
      }
    };
    fetchTables();
  }, []);

  useEffect(() => {
    loadReservations(date);
  }, [date, loadReservations]);

  const handleSlotClick = (table: TableDTO, slot: string) => {
    setForm((prev) => ({ ...prev, tableId: table.id, time: slot }));
  };

  const handleDeleteReservation = async (reservationId: string) => {
    if (!window.confirm("Reservierung wirklich löschen?")) return;
    try {
      const response = await fetch(`/api/reservations/${reservationId}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "Löschen fehlgeschlagen");
      }
      loadReservations(date);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleSubmit = async () => {
    if (!form.tableId) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        tableId: form.tableId,
        startTime: new Date(`${date}T${form.time}:00`).toISOString(),
        personCount: form.personCount,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        email: form.email,
      };
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Speichern fehlgeschlagen");
      setForm((prev) => ({ ...prev, firstName: "", lastName: "", phone: "", email: "" }));
      loadReservations(date);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.href = "/admin/login";
  };

  const formValid =
    Boolean(form.tableId && form.firstName.trim() && form.lastName.trim() && form.phone.trim() && form.email.includes("@"));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-amber-500">Admin</p>
          <h1 className="text-3xl font-semibold text-stone-900">Tageskalender {describeDate(new Date(date))}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <Button variant="ghost" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      {error && <p className="rounded-2xl border border-red-200 bg-red-50/60 px-4 py-2 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-stone-600">Lade Reservierungen...</p>
      ) : (
        <AdminCalendar
          tables={tables}
          reservations={reservations}
          onSlotClick={handleSlotClick}
          onDeleteReservation={handleDeleteReservation}
        />
      )}

      <Card>
        <h2 className="text-xl font-semibold text-stone-900">Reservierung anlegen</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-stone-700">
            Tisch
            <select
              className="mt-1 w-full rounded-xl border border-amber-200 bg-white/80 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={form.tableId}
              onChange={(event) => setForm((prev) => ({ ...prev, tableId: event.target.value }))}
            >
              {tables.map((table) => (
                <option key={table.id} value={table.id}>
                  {table.name} ({table.capacity})
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-stone-700">
            Startzeit
            <select
              className="mt-1 w-full rounded-xl border border-amber-200 bg-white/80 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              value={form.time}
              onChange={(event) => setForm((prev) => ({ ...prev, time: event.target.value }))}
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
              value={form.personCount}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, personCount: Math.max(1, Number(event.target.value) || 1) }))
              }
            />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Vorname
            <Input value={form.firstName} onChange={(event) => setForm((prev) => ({ ...prev, firstName: event.target.value }))} />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Nachname
            <Input value={form.lastName} onChange={(event) => setForm((prev) => ({ ...prev, lastName: event.target.value }))} />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Telefon
            <Input value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} />
          </label>
          <label className="text-sm font-medium text-stone-700">
            E-Mail
            <Input type="email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} />
          </label>
        </div>
        <Button className="mt-6" onClick={handleSubmit} loading={submitting} disabled={!formValid || submitting}>
          Speichern
        </Button>
      </Card>
    </div>
  );
}
