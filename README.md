This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Environment Variables

The app needs the two public Supabase variables listed in
[`.env.example`](./.env.example). They are validated at startup by
`src/libs/env.ts`.

### Local development

1. Copy the example file and fill in your own values:

   ```bash
   cp .env.example .env.local
   ```

2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in
   `.env.local`.

3. Start the dev server with `npm run dev`.

Real `.env*` files are ignored by Git; only `.env.example` is tracked. Never
commit credentials.

### Production on Vercel

Add the same two variables in **Vercel → Project → Settings → Environment
Variables**, scoped to the environments you need (Production, Preview and/or
Development), then redeploy. Vercel injects them at build time.

Only browser-safe values may use the `NEXT_PUBLIC_` prefix. A Supabase
`service_role` key or any other server secret must never be exposed to the
client: keep it unprefixed, store it only in the server environment, and use it
exclusively from server-side code. Row Level Security (RLS) must remain enabled
because the anon key is public by design.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
