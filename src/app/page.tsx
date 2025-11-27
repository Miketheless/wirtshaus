import Link from "next/link";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { Card } from "@/components/ui/card";
import { VENUE_CONTACT, BOOKING_RULES_TEXT } from "@/lib/config";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 lg:py-20">
      <section className="grid gap-10 lg:grid-cols-[1fr,1.1fr]">
        <div className="space-y-6">
          <p className="text-sm uppercase tracking-[0.3em] text-amber-500">Wirtshaus Metzenhof</p>
          <h1 className="text-4xl font-semibold text-stone-900 lg:text-5xl">
            Gemütliche Tische, online reserviert.
          </h1>
          <p className="text-lg text-stone-700">
            Reservieren Sie Ihren Lieblingsplatz im warmen Ambiente des Wirtshauses Metzenhof.
            Zwei-Stunden-Slots, klare Verfügbarkeit und sofortige E-Mail-Bestätigung.
          </p>
          <dl className="grid gap-3 text-sm text-stone-700">
            <div>
              <dt className="font-semibold text-stone-900">Telefon</dt>
              <dd>{VENUE_CONTACT.phone}</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900">E-Mail</dt>
              <dd>{VENUE_CONTACT.email}</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900">Adresse</dt>
              <dd>{VENUE_CONTACT.address}</dd>
            </div>
          </dl>
          <Card>
            <h2 className="text-lg font-semibold text-stone-900">Reservierungsregeln</h2>
            <p className="mt-2 text-sm text-stone-600">{BOOKING_RULES_TEXT}</p>
          </Card>
          <p className="text-sm text-stone-500">
            Personalzugang? {" "}
            <Link href="/admin" className="font-semibold text-amber-700 hover:underline">
              Zum Admin-Login
            </Link>
          </p>
        </div>
        <BookingFlow />
      </section>
    </main>
  );
}
