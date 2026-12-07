require("dotenv").config();
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
    StreamableHTTPClientTransport
} = require("@modelcontextprotocol/sdk/client/streamableHttp.js");
async function connectWordPress() {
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

    await client.connect(transport);
    console.log("Connected to WordPress MCP!");
    const result = await client.listTools();
    console.log("Available WordPress tools:");
 const pageResult = await client.callTool({
    name: "wp_create_page",
    arguments: {
        title: "AI Generated Test Page",
        content: "<h1>Hello from Node.js!</h1><p>This page was created using Easy MCP.</p>",
        status: "draft"
    }
});

console.log("WordPress page creation result:");
console.log(JSON.stringify(pageResult, null, 2));
await client.close();
    await client.close();
}
connectWordPress().catch(error => {
    console.log("MCP connection failed:");
    console.log(error.message);
});