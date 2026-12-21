
const http = require("http");

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.url === "/health") {
    res.end("UZBEK AI ishlayapti!");
    return;
  }

  if (req.url !== "/chat" || req.method !== "POST") {
    res.writeHead(404);
    return res.end("Topilmadi");
  }

  try {
    let body = "";
    for await (const chunk of req) body += chunk;

    const { message } = JSON.parse(body);
    if (!message || message.length > 4000) {
      throw new Error("Xabar noto'g'ri");
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + process.env.OPENAI_API_KEY
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: "Sen UZBEK AI yordamchisisan. O'zbek tilida javob ber.",
          input: message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) throw new Error("AI xatosi");

    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({
      answer: data.output_text || "Javob olinmadi"
    }));

  } catch (error) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: "Serverda xatolik" }));
  }
});

server.listen(process.env.PORT || 3000, "0.0.0.0");
