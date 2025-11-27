import Link from "next/link";

const features = [
  {
    title: "Online-Reservierung",
    description:
      "Optimierter Flow für Desktop & Mobile mit automatischer Validierung und E-Mail-Bestätigung.",
  },
  {
    title: "Kalender für das Team",
    description:
      "Übersichtliche Tagesansicht aller Restaurant-Tische inklusive Blockung und Kapazitäten.",
  },
  {
    title: "Admin-Tool mit Login",
    description:
      "Sichere Verwaltung mit Login, manuellen Buchungen, Lösch-Funktion und sofortigen Syncs.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 pb-16 pt-16">
      <section className="rounded-3xl bg-white px-8 py-12 shadow-lg ring-1 ring-amber-100">
        <p className="text-xs uppercase tracking-[0.4em] text-amber-700">
          Wirtshaus Metzenhof
        </p>
        <div className="mt-6 max-w-3xl">
          <h1 className="text-4xl font-semibold text-stone-900 md:text-5xl">
            Das komplette Tisch-Reservierungssystem für Gastgeber & Gäste
          </h1>
          <p className="mt-4 text-lg text-stone-600">
            Gäste buchen online, das Team arbeitet mit einer intuitiven
            Kalenderansicht und alle werden automatisch per E-Mail informiert.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/reservieren"
            className="rounded-2xl bg-amber-700 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-amber-600"
          >
            Tisch reservieren
          </Link>
          <Link
            href="/admin"
            className="rounded-2xl border border-stone-300 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-stone-800 hover:border-amber-600"
          >
            Zum Admin-Bereich
          </Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-100"
          >
            <h2 className="text-lg font-semibold text-stone-900">
              {feature.title}
            </h2>
            <p className="mt-3 text-sm text-stone-600">{feature.description}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
