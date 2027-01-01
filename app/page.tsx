import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { AuthActions } from "@/app/components/auth-actions";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  const displayName = user?.name || user?.email || "usuário";

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f8fa] px-5 py-12 text-[#17211d]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-36 -top-40 h-[28rem] w-[28rem] rounded-full bg-emerald-200/45 blur-[100px]" />
        <div className="absolute -bottom-48 -right-28 h-[32rem] w-[32rem] rounded-full bg-sky-200/40 blur-[110px]" />
      </div>

      <section className="w-full max-w-xl rounded-[2rem] border border-white/80 bg-white/85 p-7 shadow-[0_30px_90px_-40px_rgba(27,54,43,0.28)] backdrop-blur-xl sm:p-11">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-2xl bg-[#10231b] text-white">
              <GitHubIcon className="size-5" />
            </div>
            <span className="text-sm font-semibold tracking-tight">Auth demo</span>
          </div>
          <span className="rounded-full border border-[#e4eae6] bg-[#f7faf8] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#65736b]">
            Better Auth
          </span>
        </header>

        <div className="mt-14 sm:mt-16">
          <p className="text-sm font-medium text-[#718078]">Next.js · SQLite · GitHub</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-[-0.06em] text-[#14221b] sm:text-6xl">
            Hello World<span className="text-[#4d9b73]">.</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-[#69776f]">
            Um pequeno exemplo de autenticação social, com sua sessão persistida localmente.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-[#e8eeea] bg-[#fbfcfb] p-5 sm:p-6">
          {user ? (
            <>
              <div className="flex items-start gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-full bg-[#dff1e6] text-lg font-semibold text-[#276344]">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#829087]">Status da sessão</p>
                  <p className="mt-1 truncate font-semibold text-[#20372b]">Logado como {displayName}</p>
                  {user.email && <p className="mt-1 truncate text-sm text-[#738178]">{user.email}</p>}
                </div>
                <span className="mt-1.5 flex size-2.5 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" aria-label="Online" />
              </div>
              <div className="mt-6 border-t border-[#e8eeea] pt-5">
                <AuthActions signedIn />
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <span className="size-2.5 rounded-full bg-[#c4cdc7]" />
                <p className="font-semibold text-[#34443a]">Você não está logado</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#78857d]">
                Entre com sua conta GitHub para criar uma sessão neste demo.
              </p>
              <div className="mt-6">
                <AuthActions signedIn={false} />
              </div>
            </>
          )}
        </div>

        <footer className="mt-7 flex items-center justify-between text-xs text-[#8b9790]">
          <span>Autenticação para fins de demonstração</span>
          <span>v1.0</span>
        </footer>
      </section>
    </main>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.66 1.23 3.31.94.1-.73.4-1.23.72-1.51-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.17-3.03-.12-.29-.51-1.44.11-2.99 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.62 1.55.23 2.7.11 2.99.73.79 1.17 1.8 1.17 3.03 0 4.33-2.64 5.28-5.15 5.56.41.36.77 1.04.77 2.1v3.08c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" clipRule="evenodd" />
    </svg>
  );
}
