import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { createStrapiMcpHandlers, STRAPI_MCP_TOOLS } from "./handlers.js";

const server = new Server(
  {
    name: "toranj-strapi-mcp",
    version: "1.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const { handleToolCall } = createStrapiMcpHandlers({
  strapiBaseUrl: process.env.STRAPI_URL || process.env.STRAPI_API_URL || "http://localhost:1337",
  siteBaseUrl: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  apiToken: process.env.STRAPI_API_TOKEN,
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: [...STRAPI_MCP_TOOLS] };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  return handleToolCall(name, args);
});

async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write("Toranj Strapi MCP Server running on stdio...\n");
}

run().catch((err) => {
  process.stderr.write(`Fatal error: ${err.message}\n`);
  process.exit(1);
});
