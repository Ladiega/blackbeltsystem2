/**
 * Public (browser-safe) environment variables.
 *
 * Only variables prefixed with `NEXT_PUBLIC_` belong in this module. Next.js
 * inlines them into the client bundle at build time, so they must never contain
 * secrets.
 *
 * Server-only secrets (for example a Supabase `service_role` key) must not be
 * added here. If one is ever needed, create a separate server-only module and
 * import it exclusively from Server Components, Route Handlers, or Server
 * Actions.
 */

const PUBLIC_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
} as const;

type PublicEnvName = keyof typeof PUBLIC_ENV;

function requirePublicEnv(name: PublicEnvName): string {
  const value = PUBLIC_ENV[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        "Add it to .env.local for local development or to the Vercel project settings.",
    );
  }

  return value;
}

function requireHttpUrl(name: PublicEnvName): string {
  const value = requirePublicEnv(name);

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("Unsupported protocol");
    }
  } catch {
    throw new Error(`Environment variable ${name} must be a valid HTTP(S) URL.`);
  }

  return value;
}

export const publicEnv = {
  supabaseUrl: requireHttpUrl("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: requirePublicEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
} as const;
