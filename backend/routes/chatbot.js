const express = require("express");
const router = express.Router();

const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// Common all-caps words that are NOT stock symbols, so the regex doesn't
// mistakenly fetch a quote for them.
const STOP_WORDS = new Set([
  "I",
  "A",
  "AN",
  "THE",
  "MY",
  "IS",
  "ARE",
  "DO",
  "OK",
  "P&L",
  "LTP",
  "BUY",
  "SELL",
  "CNC",
  "MIS",
  "USD",
  "INR",
  "AI",
  "FAQ",
  "CEO",
  "IPO",
  "ETF",
  "NSE",
  "BSE",
]);

// Pull probable ticker symbols out of the user's message.
function detectSymbols(message) {
  const matches = message.match(/\b[A-Z&.]{2,10}\b/g) || [];
  // de-duplicate + drop stop-words
  return [...new Set(matches)].filter((m) => !STOP_WORDS.has(m));
}

async function fetchQuote(symbol) {
  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(
      symbol
    )}&token=${FINNHUB_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    // Finnhub returns c=0 for unknown symbols.
    if (!data || data.c === 0) return null;
    return data;
  } catch (err) {
    return null;
  }
}

router.post("/chatbot", async (req, res) => {
  try {
    const userMessage = (req.body.message || "").trim();
    if (!userMessage) {
      return res.status(400).json({ reply: "Please type a message." });
    }
    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        reply:
          "The assistant isn't configured yet (missing GEMINI_API_KEY on the server).",
      });
    }

    // 1) Portfolio context from the DB.
    const [holdings, positions] = await Promise.all([
      HoldingsModel.find({}),
      PositionsModel.find({}),
    ]);

    const holdingsText = holdings.length
      ? holdings
          .map(
            (h) =>
              `${h.name}: qty ${h.qty}, avg ${h.avg}, price ${h.price}, net ${h.net}, day ${h.day}`
          )
          .join("\n")
      : "No holdings.";

    const positionsText = positions.length
      ? positions
          .map(
            (p) =>
              `${p.product} ${p.name}: qty ${p.qty}, avg ${p.avg}, price ${p.price}, day ${p.day}`
          )
          .join("\n")
      : "No positions.";

    // 2) Live quotes for any symbols mentioned.
    const symbols = detectSymbols(userMessage);
    const quotes = [];
    for (const symbol of symbols) {
      if (!FINNHUB_API_KEY) break;
      const quote = await fetchQuote(symbol);
      if (quote) {
        quotes.push(
          `${symbol}: current ${quote.c}, high ${quote.h}, low ${quote.l}, open ${quote.o}, prevClose ${quote.pc}`
        );
      }
    }
    const quotesText = quotes.length
      ? quotes.join("\n")
      : "No live quotes were fetched for this message.";

    // 3) Build the prompt and call Gemini.
    const prompt = `You are a helpful portfolio assistant for a stock-trading app.
Answer the user's question using the context below. Be concise and clear.
If asked about a live price, use the live quotes. If the data isn't available, say so.

=== USER HOLDINGS ===
${holdingsText}

=== USER POSITIONS ===
${positionsText}

=== LIVE QUOTES ===
${quotesText}

=== USER MESSAGE ===
${userMessage}`;

    const geminiRes = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res
        .status(502)
        .json({ reply: "The assistant is unavailable right now.", error: errText });
    }

    const geminiData = await geminiRes.json();
    const reply =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't generate a response.";

    res.json({ reply });
  } catch (err) {
    res
      .status(500)
      .json({ reply: "Something went wrong.", error: err.message });
  }
});

module.exports = router;
