exports.handler = async function(event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: "Method Not Allowed"
    };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing Telegram environment variables" })
      };
    }

    const lines = [
      "🛒 New Order Received",
      `Order ID: ${body.orderId || "N/A"}`,
      `User: ${body.userName || "N/A"}`,
      `Email: ${body.userEmail || "N/A"}`,
      `Game: ${body.gameName || "N/A"}`,
      `Product: ${body.productName || "N/A"}`,
      `Price: ${body.price || "N/A"}`,
      `Player ID: ${body.playerId || "N/A"}`,
      `Type: ${body.type || "N/A"}`,
      `Status: ${body.status || "pending"}`
    ];

    const message = lines.join("\n");
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        disable_web_page_preview: true
      })
    });

    const telegramResult = await response.json();
    if (!telegramResult.ok) {
      throw new Error(telegramResult.description || "Telegram API returned an error");
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, telegramResult })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};