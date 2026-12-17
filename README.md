# KOCHHAR Parivar

Static family website with a Vercel serverless feedback endpoint.

## Repository contents

- `index.html` — homepage with the interactive 3D-inspired welcome screen and capital **K** crest.
- `feedback.html` — feedback and queries form.
- `api/feedback.js` — Vercel Node.js function that sends submissions through Resend.
- `404.html`, `favicon.svg`, `robots.txt`, `sitemap.xml` — site support files.
- `vercel.json` — Vercel hosting headers and clean URLs.

## Local preview

The frontend can be previewed with Python:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. The feedback endpoint requires Vercel or a compatible serverless runtime and will not send email from the static Python server.

## Deploy to Vercel

This project has no frontend build step.

1. Push this repository to a Git provider such as GitHub.
2. Import the repository into the **existing** Vercel project for `kochharparivar.vercel.app` (or select the correct existing project when linking).
3. Set Framework Preset to **Other**.
4. Leave Build Command and Output Directory empty/default for the static site.
5. Deploy to Production.

Do not create a duplicate Vercel project if the existing project is available.

## Required email configuration

The feedback endpoint uses [Resend](https://resend.com/). Email delivery is intentionally disabled until these environment variables are configured in Vercel:

| Variable | Required value |
|---|---|
| `RESEND_API_KEY` | Secret API key from Resend |
| `RESEND_FROM_EMAIL` | Sender address on a domain verified in Resend |

Add both variables to the **Production** environment (and Preview if desired), then redeploy.

Successful submissions are sent to:

- To: `ashishkochhar@hotmail.com`
- CC: `kochhar13@gmail.com`
- Reply-To: the email address entered by the sender

The API reports success only after Resend accepts the message. Provider acceptance does not guarantee inbox placement; check spam/quarantine and Resend delivery logs during testing.

## Security notes

- Never commit `.env` files, API keys, tokens, or credentials.
- `.gitignore` excludes `.env*`, `.vercel`, and `node_modules/`.
- The email API key is read only on the server and is never sent to browser code.

## Current release notes

- Replaced the old manual/email-client fallback flow with a server-side `/api/feedback` submission.
- Added explicit success, validation, timeout, and failure feedback to the form.
- Added an interactive 3D-inspired homepage welcome overlay with a capital **K** crest.
