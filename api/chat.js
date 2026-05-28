// api/chat.js - Secure Serverless Backend
export default async function handler(req, res) {
  // 1. Only allow POST requests for security
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    // 2. Extract the data sent by your frontend app.js
    const { systemPrompt, userQuestion } = req.body;

    if (!userQuestion) {
      return res.status(400).json({ error: 'Missing user question payload.' });
    }

    // 3. Make the hidden request to OpenRouter using our secure server key
    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`, // Hidden environmental variable
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000", 
        "X-Title": "AI Finance Tracker Secure"
      },
      body: JSON.stringify({
        model: "openrouter/auto:free",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userQuestion }
        ]
      })
    });

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text();
      return res.status(openRouterResponse.status).json({ error: `OpenRouter Error: ${errorText}` });
    }

    const data = await openRouterResponse.json();
    
    // 4. Send the AI's answer back to your frontend app.js
    return res.status(200).json(data);

  } catch (error) {
    console.error("Backend Error:", error);
    return res.status(500).json({ error: "Internal server proxy error occurred." });
  }
}