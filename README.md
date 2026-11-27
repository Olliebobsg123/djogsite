# DJ OG booking website

A Next.js website for DJ OG: gear, packages and a party booker (weekends only).

## Change anything on the site

Open **`site.config.js`**. Everything on the site comes from that file: name, email, prices, packages, extras, gear, songs, booked dates, finishing times.

To mark a date as booked, add it to `booked`, e.g. `"2027-01-09"`.

## Put it online with Vercel (free, about 5 minutes)

Ask a parent to do this with you, because both GitHub and Vercel need an account.

1. **Put the code on GitHub**
   - Make a free account at github.com.
   - Click **New repository**, call it `dj-og-site`, click **Create**.
   - On the new page, click **uploading an existing file**, drag in everything from this folder (not `node_modules` or `.next` if you have them) and click **Commit changes**.
2. **Deploy on Vercel**
   - Go to vercel.com and choose **Sign up** then **Continue with GitHub**.
   - Click **Add New... > Project**, pick `dj-og-site`, then click **Deploy**.
   - After about a minute you get a link like `dj-og-site.vercel.app`. That's your website.
3. **Updating it later:** edit `site.config.js` on GitHub (click the file, then the pencil icon, then **Commit changes**). Vercel puts the new version live automatically.

## Optional: get booking requests emailed to you automatically

Without this, customers press **Open in email** or **Copy request** and send it themselves. With it, a **Send request** button emails it straight to you.

1. Make a free account at resend.com **using ogdjbooking@gmail.com**, then go to **API Keys** and create one.
2. In Vercel, open your project, go to **Settings > Environment Variables**, and add:
   - `RESEND_API_KEY` = the key from Resend
   - `BOOKING_EMAIL` = `ogdjbooking@gmail.com`
3. Go to **Deployments**, click the three dots on the latest one, and choose **Redeploy**.

If the key is missing or something goes wrong, the site falls back to Copy and Open in email, so no requests are lost.

## Run it on your own computer (optional)

Needs Node.js 20 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.
