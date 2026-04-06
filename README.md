# Agent VP Live Package, Gemini Free Tier Version

This package switches your app from Anthropic to the Gemini API so you can run it on a free API key from Google AI Studio.

## What changed

1. The backend now calls Gemini instead of Anthropic.
2. The browser still talks only to your own `/api/chat` route.
3. Your API key stays on the server as an environment variable.
4. Default model is `gemini-2.5-flash`, which you can change through `GEMINI_MODEL`.

## What you need

1. A free Gemini API key from Google AI Studio.
2. Node.js 18 or above.

## Local run

1. Install Node.js 18 or above.
2. Open this folder in terminal.
3. Run `npm install`
4. Create a `.env` file using `.env.example`
5. Add your Gemini API key into `.env`
6. Run `npm start`
7. Open `http://localhost:3000`

## Render deployment

1. Create a new Web Service on Render.
2. Upload this folder to GitHub, then connect the repo to Render.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` = `gemini-2.5-flash`
6. Deploy.

## Notes

1. If one Gemini model is rate limited or changed, replace `GEMINI_MODEL` with another supported Gemini model from Google AI Studio.
2. Your original HTML already points to `/api/chat`, so the frontend stays simple.
