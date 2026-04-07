# Agent VP

This version upgrades the live Gemini build with:

- premium navy UI
- no italics
- stronger bold typography
- Aptos style font stack
- attachment upload button
- Gemini grounded web research
- richer prospect research format
- more personalized executive system prompt

## Environment variables

```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3000
```

## Run locally

```bash
npm install
npm start
```

## Deploy on Render

Use the same setup as your current Render service:

- Build Command: `npm install`
- Start Command: `npm start`

Then add these environment variables in Render:

- `GEMINI_API_KEY`
- `GEMINI_MODEL`

## Notes

1. Research quality is much better when you provide a company name, company website, or upload a supporting file.
2. The app now uploads files to Gemini Files API and sends them back as context in chat.
3. Web grounding helps with live public information, but exact email and phone availability still depends on what is publicly accessible and what Gemini can verify.
4. If you want even stronger lead intelligence later, the next step is adding a dedicated enrichment source or CRM layer.


This recovery build preserves the premium theme and restores the microphone button.


Level 2 intelligence update:
- stronger system prompt
- sharper lead scoring logic
- more structured research output
- slightly tuned backend response settings
