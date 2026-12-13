# DE MAIN EN MAIN – من يد ليد · AI chatbot website

Fictional Moroccan crafts festival in Tetouan (educational project, not a real event).
Visitors chat in **Arabic, French or Moroccan Darija** with "Dar Sanaa", an AI guide powered by **Google Gemini** through a secure server-side route. **No visitor needs a Claude account or any AI account.**

```
public/index.html   website + chat interface (no API key inside)
api/chat.js         serverless backend, calls Gemini, holds the system prompt and rules
vercel.json         Vercel configuration
.env.example        required environment variables
test/               backend tests (npm test)
```

## Deploy in about 10 minutes (free)

**Accounts needed (all free, no credit card required for the basic tier):** Google account (API key), GitHub account, Vercel account (sign up with GitHub).

1. **Get a Gemini API key**: open https://aistudio.google.com/apikey → *Create API key* → copy it.
2. **Put the project on GitHub**: create a new repository on https://github.com/new, then upload all files of this folder (*Add file → Upload files*; keep the `api` and `public` folders).
3. **Import in Vercel**: https://vercel.com/new → choose your repository → *Import*.
4. **Add the secret**: before clicking *Deploy*, open *Environment Variables* and add
   `GEMINI_API_KEY` = your key.
5. Click **Deploy**. Vercel gives you a public address like `https://your-project.vercel.app` to share.

*Alternative (CLI):* `npm i -g vercel`, then in this folder `vercel`, `vercel env add GEMINI_API_KEY`, `vercel --prod`.

If you add or change the key after deploying, redeploy (Deployments → ⋯ → Redeploy).

## Notes
- **Model:** default `gemini-3.5-flash-lite`, automatic fallback `gemini-3.8-flash`. Google renames and retires models often; if answers fail, set `GEMINI_MODEL` in Vercel to a current free-tier model listed at https://ai.google.dev/gemini-api/docs/models.
- **Free tier limits:** Google limits requests per minute/day. With heavy use the chatbot shows a polite "try again in a minute" message. Free-tier data may be used by Google to improve its products, so tell classmates not to type personal data.
- **Security:** the key only exists in Vercel's environment; the browser only talks to `/api/chat`. The route validates input, caps message length, and has a basic per-IP rate limit (`RATE_LIMIT_PER_MIN`).
- **Anti-invention rules:** the system prompt in `api/chat.js` forbids inventing dates, prices, hours, registration or contact details. To add real information later, put it in that prompt.
- **Local test:** `npm test` checks the backend logic with a mocked Gemini response. `vercel dev` runs the whole site locally (needs a `.env` copy of `.env.example`).
