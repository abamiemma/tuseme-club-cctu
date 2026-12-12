# Deploying the TUSEME Club workspace

The site is a static website: after `npm run build`, the **`dist`** folder *is* the website.
Upload the **whole `dist` folder** (not just `index.html`) to any static host. The photos, logos and
`config.json` live in subfolders and the site needs them.

## 0. Decide how you're launching

| Launch type | What it means | Do this first |
|---|---|---|
| **Demo / showcase** | Anyone can look around. Data stays in each visitor's own browser. | Nothing. Deploy as-is. |
| **Live club system** | Shared data, sign-in, roles, confidential Speak Out. | Do steps 1 to 5 on the in-app **Go live** page first. |

> Don't promote the Speak Out page to students from a **demo** deployment. In demo mode messages are
> saved only on the sender's device and never reach the welfare team.

---

## Option A: Netlify Drop (fastest, no account setup, about 3 minutes)

1. On your computer, in the project folder, run:
   ```
   npm install
   npm run build
   ```
2. Go to **https://app.netlify.com/drop** (sign up free with the club's email).
3. Drag the **`dist`** folder onto the page.
4. You'll get a live address like `https://random-name.netlify.app`. In **Site configuration →
   Change site name**, choose something friendly, for example `tuseme-cctu`.

To update the site later: rebuild, then in Netlify open **Deploys** and drag the new `dist` folder
onto the deploy area.

## Option B: Auto-deploy from GitHub (Netlify, Vercel or Cloudflare Pages)

Best for the long term, because every change you push goes live automatically.

1. Create a GitHub repository and push this project to it.
2. In Netlify / Vercel / Cloudflare Pages choose **Import from Git** and pick the repository.
3. Use these settings (Netlify reads `netlify.toml` automatically):
   - **Build command:** `npm run build`
   - **Output / publish directory:** `dist`
   - **Node version:** 20
4. Deploy. Done.

## Option C: GitHub Pages (free)

1. Push the project to a GitHub repository named anything you like (the branch must be `main`).
2. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds and publishes on every push.
4. Your site appears at `https://<your-username>.github.io/<repo-name>/`.

Note: Pages on a free account requires a **public** repository. The Supabase *anon* key in `config.json`
is designed to be public, but never commit the `service_role` key.

## Option D: CCTU's own server or shared hosting (cPanel etc.)

1. Run `npm run build`.
2. Upload the **contents** of `dist` into the web folder (for example `public_html/tuseme/`).
3. The site works from the root of a domain **or** from a sub-folder.
4. Ask ICT for **HTTPS**. Sign-in will not work reliably over plain `http://`.

---

## After deploying (live club system only)

1. **Tell Supabase your address.** Supabase → Authentication → URL Configuration → set **Site URL** to
   your live address and add it under **Redirect URLs**. Password-reset and confirmation emails use it.
2. **Check `config.json` is on the live site.** Open `https://your-site/config.json`. It should show your
   Project URL and anon key. You can edit this file directly on the host. No rebuild is needed.
3. **Sign up, then promote yourself** to administrator (Go live → step 5).
4. **Run the launch checklist** at the bottom of the Go live page, especially:
   - real support contacts on Speak Out (Setup → Leadership),
   - demo content cleared,
   - a Welfare account created and a test Speak Out message received from a private/incognito window.

## Custom domain (e.g. `tuseme.cctu.edu.gh`)

Ask CCTU ICT to create a **CNAME** record pointing `tuseme` at the address your host gives you
(Netlify, Vercel and Cloudflare Pages each show the exact value under *Domains*). HTTPS is issued
automatically. Afterwards update the Supabase **Site URL** to the new address.

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Page loads but photos or logos are missing | Only `index.html` was uploaded. Upload the whole `dist` folder. |
| It still shows "Demo mode" after you connected | `config.json` is empty or wasn't uploaded, or the browser cached it. Hard-refresh and open `/config.json`. |
| "Couldn't load club data" | The database script (Go live → step 2) wasn't run, or the URL or key is wrong. Use **Test connection**. |
| Sign-up works but no email arrives | Supabase's built-in email is for testing only. Set up your own SMTP, or turn off **Confirm email**. |
| Signed in but stuck on "waiting for approval" | Normal. An administrator approves new accounts (Go live → people & access). |
| Reset-password link opens the wrong site | The **Site URL** in Supabase still points to an old address. |

## Keeping it healthy

- Back up your data from the Supabase dashboard from time to time (Table editor → export).
- Never share the Supabase **service_role** key or database password.
- Hand over the Supabase, hosting and domain logins to the next executive as part of the annual handover.
