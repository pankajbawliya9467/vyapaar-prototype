require('dotenv').config();
const express = require('express');
const { detectIntent, extractItems } = require('./extractor');
const { sendMessage } = require('./whatsapp');

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// Webhook verification (GET)
app.get('/webhook', (req, res) => {

    console.log('Webhook verification request received');
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verified');
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Incoming messages (POST)
app.post('/webhook', async (req, res) => {
  try {
    const { entry } = req.body;
      console.log('Webhook  request received');
    if (!entry) return res.sendStatus(200);

    const changes = entry[0]?.changes;
    if (!changes) return res.sendStatus(200);

    const message = changes[0]?.value?.messages?.[0];
    if (!message) return res.sendStatus(200);

    const from = message.from; // sender phone number
    const msgType = message.type;

    let msgText = '';
    if (msgType === 'text') {
      msgText = message.text.body;
    } else if (msgType === 'voice' || msgType === 'image') {
      // For now, just acknowledge; we'll add media processing later.
      await sendMessage(from, "Voice/image order received. Processing via AI soon. For now, send text order.");
      return res.sendStatus(200);
    } else {
      // ignore
      return res.sendStatus(200);
    }

    console.log(`Received message from ${from}: ${msgText}`);

    const intent = detectIntent(msgText);
    console.log('Intent:', intent);

    if (intent === 'ORDER') {
      const items = extractItems(msgText);
      if (items.length === 0) {
        await sendMessage(from, "Kuch items samajh nahi aaye. Kripya dobara batayein.");
      } else {
        // Build confirmation message
        let reply = "*Order Preview:*\n";
        items.forEach((item, idx) => {
          reply += `${idx + 1}. ${item.name} x${item.quantity} - ₹${item.total}\n`;
        });
        const totalAmount = items.reduce((sum, i) => sum + i.total, 0);
        reply += `\n*Total: ₹${totalAmount}*\n`;
        reply += "Order confirm karne ke liye 'YES' reply karein.";
        await sendMessage(from, reply);
      }
    } else if (intent === 'QUERY') {
      // For now, default reply for queries
      await sendMessage(from, "Aapki query humne note kar li hai. Jald hi jawab denge.");
    } else {
      // OTHER - ignore or polite message
      await sendMessage(from, "Dhanyavad. Order ke liye item aur quantity batayein.");
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error('Webhook error:', error);
    return res.sendStatus(200);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT,"0.0.0.0", () => {
  console.log(`Vyapaar prototype running on port ${PORT}`);
});
