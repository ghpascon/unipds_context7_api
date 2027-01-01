"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthActions({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setBusy(true);
    setError("");
    const result = await authClient.signIn.social({
      provider: "github",
      callbackURL: "/",
    });
    if (result.error) {
      setError(result.error.message ?? "Não foi possível iniciar o login.");
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError("");
    const result = await authClient.signOut();
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Não foi possível encerrar a sessão.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      {signedIn ? (
        <button
          type="button"
          onClick={signOut}
          disabled={busy}
          className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#dfe7e1] bg-white px-4 text-sm font-semibold text-[#405148] transition hover:border-[#c5d5ca] hover:bg-[#f5f9f6] disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Saindo…" : "Sair"}
        </button>
      ) : (
        <button
          type="button"
          onClick={signIn}
          disabled={busy}
          className="group inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#14231b] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(18,43,30,0.65)] transition hover:-translate-y-0.5 hover:bg-[#203a2c] hover:shadow-[0_12px_24px_-10px_rgba(18,43,30,0.55)] disabled:cursor-wait disabled:opacity-70"
        >
          <GitHubIcon className="size-[18px] transition-transform group-hover:scale-110" />
          {busy ? "Conectando…" : "Entrar com GitHub"}
        </button>
      )}
      {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.66 1.23 3.31.94.1-.73.4-1.23.72-1.51-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.17-3.03-.12-.29-.51-1.44.11-2.99 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.62 1.55.23 2.7.11 2.99.73.79 1.17 1.8 1.17 3.03 0 4.33-2.64 5.28-5.15 5.56.41.36.77 1.04.77 2.1v3.08c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" clipRule="evenodd" />
    </svg>
  );
}
