"use client";

import { useState } from "react";
import clsx from "clsx";

export function AdminLoginForm() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Login fehlgeschlagen.");
      }

      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login fehlgeschlagen.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f2ec] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl bg-white p-10 shadow-xl"
      >
        <p className="text-sm uppercase tracking-[0.4em] text-amber-700">
          Wirtshaus Metzenhof
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-stone-900">
          Admin Login
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Bitte Zugangsdaten eingeben, um Reservierungen zu verwalten.
        </p>

        <div className="mt-8 space-y-4">
          <label className="block text-sm font-medium text-stone-600">
            Benutzername
            <input
              className="mt-2 w-full rounded-2xl border border-stone-200 px-4 py-3 text-stone-900 focus:border-amber-600 focus:outline-none"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="block text-sm font-medium text-stone-600">
            Passwort
            <input
              type="password"
              className="mt-2 w-full rounded-2xl border border-stone-200 px-4 py-3 text-stone-900 focus:border-amber-600 focus:outline-none"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={clsx(
            "mt-8 w-full rounded-2xl bg-amber-700 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white",
            isSubmitting && "opacity-60"
          )}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Wird geprüft ..." : "Anmelden"}
        </button>
      </form>
    </div>
  );
}
