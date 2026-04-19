This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Beauty Preview MVP

This branch adds a `/preview` flow — patient uploads a selfie, picks Botox / filler / laser / peel treatments (or a future-self projection), sees a clinically-styled before/after slider, and can request a consultation. See [`docs/MVP_PLAN.md`](./docs/MVP_PLAN.md) and [`docs/APP_STORE_DEPLOYMENT.md`](./docs/APP_STORE_DEPLOYMENT.md).

## Getting Started

```bash
cp .env.example .env.local        # all keys are optional — runs in mock mode without them
npm install
npm run dev
```

Open [http://localhost:3000/preview](http://localhost:3000/preview) for the new flow, or [http://localhost:3000](http://localhost:3000) for the existing internal dashboard.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
