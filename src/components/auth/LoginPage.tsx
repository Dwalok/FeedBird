"use client";

import { useState } from "react";
import { ArrowRight, LockKeyhole, Server, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/ui/LogoMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        throw new Error("Identifiants invalides");
      }

      window.location.href = "/dashboard";
    } catch {
      setErrorMessage("Identifiants invalides ou configuration d’authentification incomplète.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen px-4 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="surface-card relative overflow-hidden p-8 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(45,212,191,0.16),transparent_28%)]" />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between">
              <LogoMark />
              <ThemeToggle />
            </div>

            <div className="mt-16 max-w-2xl space-y-8">
              <div className="space-y-4">
                <p className="section-label">Dashboard personnel</p>
                <h1 className="font-display text-5xl font-semibold tracking-tight text-ink lg:text-6xl">
                  Une timeline de veille pensée comme un vrai produit de lecture.
                </h1>
                <p className="max-w-xl text-base leading-8 text-muted">
                  FeedBird transforme FreshRSS en flux premium: recherche transverse, sidebar par
                  catégories et sources, états locaux, favoris et lecture rapide.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[26px] border border-line/70 bg-panelAlt/75 p-5">
                  <ShieldCheck className="h-5 w-5 text-accent" />
                  <p className="mt-4 text-sm font-semibold text-ink">Session simple et sécurisée</p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Cookie HTTP-only, routes protégées, configuration minimale pour un usage perso.
                  </p>
                </div>
                <div className="rounded-[26px] border border-line/70 bg-panelAlt/75 p-5">
                  <Server className="h-5 w-5 text-accent" />
                  <p className="mt-4 text-sm font-semibold text-ink">FreshRSS encapsulé côté serveur</p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Les identifiants FreshRSS ne quittent jamais le backend Next.js.
                  </p>
                </div>
                <div className="rounded-[26px] border border-line/70 bg-panelAlt/75 p-5">
                  <LockKeyhole className="h-5 w-5 text-accent" />
                  <p className="mt-4 text-sm font-semibold text-ink">Auto-hébergeable immédiatement</p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Docker, reverse proxy, mocks de dev et stockage local des états.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="surface-card flex items-center p-6 lg:p-10">
          <div className="mx-auto w-full max-w-md">
            <p className="section-label">Connexion</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
              Accéder au dashboard
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Utilise les identifiants configurés via <code>APP_USERNAME</code> et{" "}
              <code>APP_PASSWORD_HASH</code>.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-ink">Nom d’utilisateur</span>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-line/70 bg-panelAlt/70 px-4 text-sm text-ink placeholder:text-muted"
                  placeholder="admin"
                  autoComplete="username"
                  required
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-ink">Mot de passe</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-line/70 bg-panelAlt/70 px-4 text-sm text-ink placeholder:text-muted"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </label>

              {errorMessage ? (
                <div className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-ink">
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-accent/40 bg-accent/10 px-4 text-sm font-semibold text-ink transition hover:bg-accent/20 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Connexion..." : "Entrer dans FeedBird"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
