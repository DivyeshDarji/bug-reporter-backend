const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.post("/create-jira", async (req, res) => {
  try {
    const { payload, screenshot } = req.body;

    console.log("🔹 Creating Jira Issue...");

    // ✅ STEP 1: Create Issue
    const issueResponse = await axios.post(
      "https://rpsincusa.atlassian.net/rest/api/3/issue",
      payload,
      {
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(
              `${process.env.JIRA_EMAIL}:${process.env.JIRA_TOKEN}`
            ).toString("base64"),
          "Content-Type": "application/json"
        }
      }
    );

    const issueKey = issueResponse.data.key;
    console.log("✅ Issue Created:", issueKey);

    // ✅ STEP 2: Upload Screenshot as Attachment
    if (screenshot) {
      console.log("📸 Uploading screenshot...");

      // Convert base64 → buffer
      const base64Data = screenshot.replace(/^data:image\/png;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");

      const FormData = require("form-data");
      const form = new FormData();

      form.append("file", buffer, {
        filename: "screenshot.png",
        contentType: "image/png"
      });

      await axios.post(
        `https://rpsincusa.atlassian.net/rest/api/3/issue/${issueKey}/attachments`,
        form,
        {
          headers: {
            ...form.getHeaders(),
            Authorization:
              "Basic " +
              Buffer.from(
                `${process.env.JIRA_EMAIL}:${process.env.JIRA_TOKEN}`
              ).toString("base64"),
            "X-Atlassian-Token": "no-check"   // ✅ REQUIRED
          }
        }
      );

      console.log("✅ Screenshot attached!");
    }

    res.json({ success: true, issueKey });

  } catch (error) {
    console.error("❌ Jira Error:", error.response?.data || error.message);
    res.status(500).json(error.response?.data || { error: "Failed" });
  }
});

app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});