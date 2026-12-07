
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
    StreamableHTTPClientTransport
} = require("@modelcontextprotocol/sdk/client/streamableHttp.js");
const express = require("express");
const cors = require("cors");
// Gemini setup
const API_KEY = process.env.GEMINI_API_KEY;
console.log(API_KEY ? "API key loaded" : "API key missing");
const ai = new GoogleGenAI({
    apiKey: API_KEY
});
// Express setup
const app = express();
app.use(cors());
app.use(express.json());
// WordPress MCP function
async function createWordPressPage(html) {
    const client = new Client({
        name: "ai-wordpress-builder",
        version: "1.0.0"
    });
    const transport = new StreamableHTTPClientTransport(
        new URL(process.env.WORDPRESS_MCP_URL),
        {
            requestInit: {
                headers: {
                    Authorization: `Bearer ${process.env.WORDPRESS_MCP_TOKEN}`
                }
            }
        }
    );
    try {
        await client.connect(transport);
        console.log("Connected to WordPress MCP!");
        const result = await client.callTool({
            name: "wp_create_page",
            arguments: {
                title: "AI Generated Website",
                content: html,
                status: "draft"
            }
        });
        const textResult = result.content.find(
            item => item.type === "text"
        );
        if (!textResult) {
            throw new Error("WordPress did not return page details.");
        }
        return JSON.parse(textResult.text);

    } finally {
        await client.close();
    }
}
// Home route
app.get("/", (req, res) => {
    res.send("AI WordPress Builder Backend is Running!");
});
// Generate website route
app.post("/generate", async (req, res) => {
     try {
        const userPrompt = req.body.prompt;
        if (!userPrompt) {
            return res.status(400).json({
                message: "Please enter a prompt."
            });
        }
        // Step 1: Generate HTML using Gemini
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `Create a complete website based on this prompt: ${userPrompt}
Requirements:
- Generate complete HTML code.
- Include CSS inside a style tag.
- Make the design modern and responsive.
- Include all necessary HTML sections.
- Return only the HTML code.
- Do not use Markdown code blocks.`
        });
        const generatedHTML = response.text;
        // Step 2: Save generated HTML in WordPress
        const page = await createWordPressPage(generatedHTML);
        // Step 3: Send results to frontend
        res.json({
            message: "Website generated and saved successfully!",
            result: generatedHTML,
            page: page
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Something went wrong",
            error: error.message
        });
    }
});
// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
