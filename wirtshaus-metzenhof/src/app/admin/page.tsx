import type { Metadata } from "next";
import { format } from "date-fns";
import { getCurrentAdmin } from "@/lib/auth";
import { getReservationsForDay, getTables } from "@/lib/reservations";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin | Wirtshaus Metzenhof",
  description: "Reservierungen verwalten und Kalender einsehen.",
};

export default async function AdminPage() {
  const admin = await getCurrentAdmin();
  const today = format(new Date(), "yyyy-MM-dd");

  if (!admin) {
    return <AdminLoginForm />;
  }

  const [tables, reservations] = await Promise.all([
    getTables(),
    getReservationsForDay(new Date(`${today}T00:00:00`)),
  ]);

  const serializedReservations = reservations.map((reservation) => ({
    id: reservation.id,
    tableId: reservation.tableId,
    firstName: reservation.firstName,
    lastName: reservation.lastName,
    email: reservation.email,
    phone: reservation.phone,
    personCount: reservation.personCount,
    startTime: reservation.startTime.toISOString(),
    endTime: reservation.endTime.toISOString(),
  }));

  return (
    <AdminDashboard
      initialTables={tables}
      initialReservations={serializedReservations}
      initialDate={today}
    />
  );
}
