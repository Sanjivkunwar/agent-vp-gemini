const express = require('express');
const path = require('path');
const fs = require('fs');
const os = require('os');
const multer = require('multer');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 5 }
});

app.use(express.json({ limit: '3mb' }));
app.use(express.static(path.join(__dirname)));

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is missing on the server.');
  return new GoogleGenAI({ apiKey });
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'Agent VP Premium', provider: 'Gemini', model: MODEL });
});

app.post('/api/upload', upload.array('files', 5), async (req, res) => {
  try {
    if (!req.files || !req.files.length) {
      return res.status(400).json({ error: 'No files received.' });
    }

    const ai = getClient();
    const uploaded = [];

    for (const file of req.files) {
      const tempPath = path.join(os.tmpdir(), `${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`);
      fs.writeFileSync(tempPath, file.buffer);
      try {
        const gemFile = await ai.files.upload({
          file: tempPath,
          config: { mimeType: file.mimetype || 'application/octet-stream' }
        });
        uploaded.push({
          name: file.originalname,
          mimeType: file.mimetype || 'application/octet-stream',
          uri: gemFile.uri,
          fileRef: gemFile.name
        });
      } finally {
        fs.unlinkSync(tempPath);
      }
    }

    return res.json({ files: uploaded });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Upload failed.' });
  }
});

function buildContents(messages, attachments = []) {
  const contents = [];

  for (const message of messages) {
    contents.push({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(message.content || '') }]
    });
  }

  if (attachments.length) {
    const fileParts = attachments
      .filter((file) => file.uri && file.mimeType)
      .map((file) => ({
        fileData: {
          mimeType: file.mimeType,
          fileUri: file.uri
        }
      }));

    if (fileParts.length) {
      contents.push({
        role: 'user',
        parts: [
          { text: 'Use these uploaded files as first priority context where relevant.' },
          ...fileParts
        ]
      });
    }
  }

  return contents;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { system, messages, attachments = [], useGrounding = true } = req.body || {};
    if (!system || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Invalid request body.' });
    }

    const ai = getClient();
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildContents(messages, attachments),
      config: {
        systemInstruction: system,
        temperature: 0.45,
        topP: 0.9,
        maxOutputTokens: 1800,
        tools: useGrounding ? [{ googleSearch: {} }] : undefined
      }
    });

    const reply = response.text;
    if (!reply) {
      return res.status(502).json({ error: 'Gemini returned an empty response.' });
    }

    const candidates = response.candidates || [];
    const groundingMetadata = candidates[0]?.groundingMetadata || null;
    const sources = [];

    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        const web = chunk.web;
        if (web?.uri && !sources.find((s) => s.url === web.uri)) {
          sources.push({ title: web.title || web.uri, url: web.uri });
        }
      }
    }

    return res.json({ reply, sources });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Unexpected server error.' });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Agent VP Premium live on http://localhost:${PORT}`);
});
