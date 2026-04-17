const express = require("express");
const kafka = require("kafka-node");

const app = express();
const PORT = 4005;

// 🔥 Retry function for Kafka connection
function startConsumer(retries = 5) {
  try {
    const client = new kafka.KafkaClient({
      kafkaHost: "kafka:9092"
    });

    const consumer = new kafka.Consumer(
      client,
      [{ topic: "events", partition: 0 }],
      {
        autoCommit: true,
        groupId: "notification-group"
      }
    );

    console.log("✅ Kafka Consumer Connected (notification-service)");

    const eventsLog = [];

    consumer.on("message", (msg) => {
      console.log("📩 Notification:", msg.value);
      try {
        const parsed = JSON.parse(msg.value);
        eventsLog.unshift({ icon: "❤️", text: `Someone liked a song! (Song ID: ${parsed.songId})` });
        if (eventsLog.length > 5) eventsLog.pop(); // keep last 5
      } catch (e) {
        console.error(e);
      }
    });

    app.get("/notifications", (req, res) => {
      res.json(eventsLog);
    });

    consumer.on("error", (err) => {
      console.error("❌ Kafka Consumer Error:", err);
    });

  } catch (err) {
    console.error("❌ Kafka Connection Failed:", err);

    if (retries > 0) {
      console.log(`🔄 Retrying Kafka connection... (${retries})`);
      setTimeout(() => startConsumer(retries - 1), 5000);
    } else {
      console.error("❌ Kafka failed after retries");
    }
  }
}

// 🚀 Start Kafka consumer
startConsumer();

// ✅ Keep container alive (VERY IMPORTANT)
app.get("/", (req, res) => {
  res.send("Notification Service Running");
});

app.listen(PORT, () => {
  console.log(`🚀 Notification service running on port ${PORT}`);
});