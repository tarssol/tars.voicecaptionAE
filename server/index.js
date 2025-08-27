const express = require("express");
const fetch = require("node-fetch");
const FormData = require("form-data");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5142;

// Тестовий endpoint
app.get("/", (req, res) => {
  res.send("✅ Tars ElevenLabs proxy is running!");
});

// Endpoint: список голосів
app.get("/voices", async (req, res) => {
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: {
        "xi-api-key": process.env.XI_API_KEY,
      },
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching voices");
  }
});

app.listen(PORT, () => {
  console.log(`🚀 tars ElevenLabs proxy ▶ http://127.0.0.1:${PORT}`);
});

