require("dotenv").config();
const express = require("express");
const puppeteer = require("puppeteer");
const mysql = require("mysql2/promise");
const cors = require("cors");
const { exec } = require("child_process");

const app = express();
app.use(express.json());
app.use(cors()); // Enable CORS

app.post("/scrape", async (req, res) => {
  const { url, title, remarks } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    // 1️⃣ Scrape the page
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle2" });
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const text = await page.evaluate(() => {
      document.querySelectorAll("script, style, noscript").forEach((el) => el.remove());
      return document.body.innerText.replace(/\s+/g, " ").trim();
    });
    await browser.close();

    // 2️⃣ Save to MySQL
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT,
    });

    const [result] = await connection.execute(
      "INSERT INTO scraped_pages (url, title, remarks, page_text) VALUES (?, ?, ?, ?)",
      [url, title || null, remarks || null, text]
    );

    const insertedId = result.insertId; // ✅ ID of inserted row
    await connection.end();

    // 3️⃣ Run Python NLP script with the inserted ID
    exec(`python nlp.py ${insertedId}`, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error running NLP script: ${error.message}`);
        return;
      }
      if (stderr) console.error(`Python stderr: ${stderr}`);
      console.log(`NLP output for row ${insertedId}:\n${stdout}`);
    });

    res.json({
      success: true,
      message: "Page scraped, saved, and NLP script executed",
      insertedId,
      textLength: text.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
