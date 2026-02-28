#!/usr/bin/env node

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { WebflowClient } from "webflow-api";
import {
  createMcpServer,
  registerDesignerTools,
  registerLocalTools,
  registerMiscTools,
  registerTools,
} from "./mcp";
import { initDesignerAppBridge } from "./modules/designerAppBridge";

// Verify WEBFLOW_TOKEN exists - use dummy token for testing
const WEBFLOW_TOKEN = process.env.WEBFLOW_TOKEN || "dummy_token_for_testing";

// Create a Webflow client
const webflowClient = new WebflowClient({
  accessToken: WEBFLOW_TOKEN,
});

// Return the Webflow client
function getClient() {
  return webflowClient;
}

// Configure and run local MCP server (stdio transport)
async function run() {
  const server = createMcpServer();
  const { callTool } = await initDesignerAppBridge();
  registerMiscTools(server);
  registerTools(server, getClient);
  registerDesignerTools(server, {
    callTool,
    getClient,
  });

  //Only valid for OSS MCP Version.
  registerLocalTools(server, {
    callTool,
    getClient,
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}
run();