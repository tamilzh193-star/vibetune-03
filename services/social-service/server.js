const express = require("express");
const mongoose = require("mongoose");
const kafka = require("kafka-node");

const app = express();
app.use(express.json());

const PORT = 4004;

// ✅ MongoDB connection
mongoose.connect("mongodb://mongo:27017/socialdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected (social-service)"))
.catch(err => console.error("❌ MongoDB error:", err));

// ✅ Kafka setup with retry
let producer;

function connectKafka(retries = 5) {
  try {
    const client = new kafka.KafkaClient({
      kafkaHost: "kafka:9092"
    });

    producer = new kafka.Producer(client);

    producer.on("ready", () => {
      console.log("✅ Kafka Producer Ready (social-service)");
    });

    producer.on("error", (err) => {
      console.error("❌ Kafka Producer Error:", err);
    });

  } catch (err) {
    console.error("❌ Kafka Connection Failed:", err);

    if (retries > 0) {
      console.log(`🔄 Retrying Kafka... (${retries})`);
      setTimeout(() => connectKafka(retries - 1), 5000);
    } else {
      console.error("❌ Kafka failed after retries");
    }
  }
}

connectKafka();

// ✅ Schema
const Like = mongoose.model("Like", {
  userId: String,
  songId: String
});

// ✅ Like API
app.post("/like", async (req, res) => {
  try {
    const data = await Like.create(req.body);

    // 🔥 Send event to Kafka
    if (producer) {
      producer.send([
        {
          topic: "events",
          messages: JSON.stringify(data)
        }
      ], (err, result) => {
        if (err) {
          console.error("❌ Kafka send error:", err);
        } else {
          console.log("📤 Event sent to Kafka:", result);
        }
      });
    }

    res.json({ message: "Liked", data });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get Likes for a song
app.get("/likes/:songId", async (req, res) => {
  try {
    const count = await Like.countDocuments({ songId: req.params.songId });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/", (req, res) => {
  res.send("Social Service Running");
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Social service running on port ${PORT}`);
});