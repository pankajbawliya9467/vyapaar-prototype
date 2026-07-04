require("dotenv").config();

const express = require("express");
const { detectIntent, extractItems } = require("./extractor");
const { sendMessage } = require("./whatsapp");

const app = express();

app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// Health check route
app.get("/", (req, res) => {
  return res.status(200).send("Vyapaar prototype webhook server is running");
});

// Request logger - ye har request ko log karega
app.use((req, res, next) => {
  console.log("====================================");
  console.log("REQUEST RECEIVED");
  console.log("Time:", new Date().toISOString());
  console.log("Method:", req.method);
  console.log("URL:", req.originalUrl);
  console.log("====================================");
  next();
});

// Webhook verification GET
app.get("/webhook", (req, res) => {
  console.log("Webhook verification request received");
  console.log("Query:", req.query);

  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verified successfully");
    return res.status(200).send(challenge);
  }

  console.log("Webhook verification failed");
  return res.sendStatus(403);
});

// Incoming WhatsApp messages POST
app.post("/webhook", (req, res) => {
  console.log("Webhook POST request received");
  console.log("Webhook body:", JSON.stringify(req.body, null, 2));

  // Important: Meta ko turant 200 response do
  res.sendStatus(200);

  // Background me message process karo
  processIncomingMessage(req.body).catch((error) => {
    console.error("Webhook processing error:", error);
  });
});

async function processIncomingMessage(body) {
  const { entry } = body;

  if (!entry) {
    console.log("No entry found in webhook body");
    return;
  }

  const changes = entry[0]?.changes;

  if (!changes) {
    console.log("No changes found in webhook body");
    return;
  }

  const value = changes[0]?.value;
  const message = value?.messages?.[0];
  const contact = value?.contacts?.[0];

  // Status events bhi aa sakte hain, unme messages nahi hota
  if (!message) {
    console.log("No message found. Maybe this is a status/update event.");
    console.log("Value:", JSON.stringify(value, null, 2));
    return;
  }

  const from = message.from;
  const userName = contact?.profile?.name || "User";
  const msgType = message.type;

  let msgText = "";

  if (msgType === "text") {
    msgText = message.text?.body || "";
  } else if (msgType === "voice" || msgType === "image") {
    await sendMessage(
      from,
      "Voice/image order received. Processing via AI soon. For now, please send text order."
    );
    return;
  } else {
    console.log("Unsupported message type:", msgType);
    await sendMessage(
      from,
      "Dhanyavad. Filhal text order supported hai. Kripya item aur quantity text me bhejein."
    );
    return;
  }

  console.log("New WhatsApp message");
  console.log("From:", from);
  console.log("Name:", userName);
  console.log("Type:", msgType);
  console.log("Text:", msgText);

  const intent = detectIntent(msgText);
  console.log("Intent:", intent);

  if (intent === "ORDER") {
    const items = extractItems(msgText);

    console.log("Extracted items:", items);

    if (!items || items.length === 0) {
      await sendMessage(
        from,
        "Kuch items samajh nahi aaye. Kripya dobara item aur quantity ke sath batayein."
      );
      return;
    }

    let reply = "*Order Preview:*\n";

    items.forEach((item, idx) => {
      reply += `${idx + 1}. ${item.name} x${item.quantity} - ₹${item.total}\n`;
    });

    const totalAmount = items.reduce((sum, item) => {
      return sum + Number(item.total || 0);
    }, 0);

    reply += `\n*Total: ₹${totalAmount}*\n`;
    reply += "Order confirm karne ke liye 'YES' reply karein.";

    await sendMessage(from, reply);
    return;
  }

  if (intent === "QUERY") {
    await sendMessage(
      from,
      "Aapki query humne note kar li hai. Jald hi jawab denge."
    );
    return;
  }

  await sendMessage(
    from,
    "Dhanyavad. Order ke liye item aur quantity batayein. Example: 2 maggi aur 1 tata namak bhejo"
  );
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Vyapaar prototype running on port ${PORT}`);
  console.log("VERIFY_TOKEN exists:", VERIFY_TOKEN ? "YES" : "NO");
});
