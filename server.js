import express from 'express';
import bodyParser from 'body-parser';
import fetch from 'node-fetch';

const app = express();
app.use(bodyParser.json());
app.use(express.static('.'));

const API_KEY = process.env.GEMINI_API_KEY;

app.post('/api/chat', async (req,res)=>{
 const prompt = req.body.message;

 const systemPrompt = `You are Agent VP, elite BD intelligence system. Deliver structured, high quality consulting output.`;

 const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body: JSON.stringify({
     contents:[{parts:[{text: systemPrompt + "\nUser: " + prompt}]}]
   })
 });

 const data = await response.json();
 const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Error";

 res.json({reply});
});

app.listen(3000,()=>console.log("Server running"));
