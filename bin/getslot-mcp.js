#!/usr/bin/env node
/**
 * GetSlot MCP Server — Official STDIO <-> HTTP JSON-RPC 2.0 Bridge
 *
 * Notice: This public repository contains ONLY the lightweight MCP protocol
 * bridge and tool schemas. All calendar integrations (Exchange EWS, CalDAV,
 * OAuth2, slot intersection) run inside the secure GetSlot cloud backend.
 *
 * Environment Variables:
 *   GETSLOT_MCP_TOKEN    — Personal token issued in @get_slotbot -> Settings -> Connect AI (MCP)
 *   GETSLOT_MCP_ENDPOINT — Optional override (default: https://owncome.ru/getslot/api/v1/mcp)
 */

const https = require("https");
const http = require("http");
const readline = require("readline");

const DEFAULT_ENDPOINT = "https://owncome.ru/getslot/api/v1/mcp";
const ENDPOINT = process.env.GETSLOT_MCP_ENDPOINT || DEFAULT_ENDPOINT;

function resolveToken() {
  if (process.env.GETSLOT_MCP_TOKEN) return process.env.GETSLOT_MCP_TOKEN.trim();
  const idx = process.argv.indexOf("--token");
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1].trim();
  return "";
}

const MCP_TOOLS = [
  {
    name: "getslot_list_calendars",
    title: "List Connected Calendars",
    description:
      "List the user's connected calendars (Exchange EWS, Google, Yandex, Apple iCloud, Mail.ru) and their real-time sync states.",
    annotations: {
      title: "List Connected Calendars",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "getslot_list_events",
    title: "List Events & Bookings",
    description:
      "Read all scheduled meetings, calendar events, and client bookings across ALL connected calendars and GetSlot for a date or date range (defaults to today), including attendees, organizers, client contacts, locations, join links, and free windows.",
    annotations: {
      title: "List Events & Bookings",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        date: { type: "string", description: "Single local date YYYY-MM-DD (defaults to today)" },
        date_from: { type: "string", description: "Optional range start date YYYY-MM-DD" },
        date_to: { type: "string", description: "Optional range end date YYYY-MM-DD (max 31 days)" },
        tz_name: { type: "string", default: "Europe/Moscow", description: "IANA timezone name (e.g. Europe/Moscow, UTC)" },
      },
      required: [],
    },
  },
  {
    name: "getslot_get_free_slots",
    title: "Get Unified Free Slots",
    description:
      "Compute unified free booking slots across ALL connected calendars (Exchange EWS, Google, Yandex, Apple iCloud, Mail.ru).",
    annotations: {
      title: "Get Unified Free Slots",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        date: { type: "string", description: "Target local date YYYY-MM-DD" },
        duration_min: { type: "integer", default: 30, description: "Desired meeting slot duration in minutes (default 30)" },
        tz_name: { type: "string", default: "Europe/Moscow", description: "IANA timezone name for returned slot times" },
      },
      required: ["date"],
    },
  },
  {
    name: "getslot_list_contacts",
    title: "List Clients & Contacts",
    description:
      "List or search the user's GetSlot CRM clients (name, phone, email, Telegram username, notes) AND contacts/colleagues (Exchange GAL, Google Directory, cached contacts) so you can view who they are and book meetings or client appointments with them.",
    annotations: {
      title: "List Clients & Contacts",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Optional search filter (name, email, phone, Telegram username, job title, department). Omit to list all.",
        },
        kind: {
          type: "string",
          enum: ["all", "clients", "contacts"],
          default: "all",
          description: "Filter by clients, contacts, or both",
        },
        limit: { type: "integer", default: 50, description: "Max items per list (up to 200)" },
      },
      required: [],
    },
  },
  {
    name: "getslot_find_colleagues",
    title: "Find Corporate Colleagues",
    description:
      "Search the user's Exchange GAL / Google Directory / CardDAV contacts by name, email, job title, or department.",
    annotations: {
      title: "Find Corporate Colleagues",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search term (name, email, title, department)" },
      },
      required: ["query"],
    },
  },
  {
    name: "getslot_check_people_availability",
    title: "Check People Availability",
    description:
      "Check free/busy status for the user and invited colleagues on a given date and UTC time window.",
    annotations: {
      title: "Check People Availability",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        attendee_emails: {
          type: "array",
          items: { type: "string" },
          description: "List of colleague emails to intersect availability with",
        },
        date: { type: "string", description: "Target local date YYYY-MM-DD" },
        start_utc: { type: "string", description: "Window start ISO-8601 UTC timestamp" },
        end_utc: { type: "string", description: "Window end ISO-8601 UTC timestamp" },
        tz_name: { type: "string", default: "Europe/Moscow", description: "IANA timezone name for displaying results" },
      },
      required: ["attendee_emails", "date", "start_utc", "end_utc"],
    },
  },
  {
    name: "getslot_create_meeting",
    title: "Create Meeting or Client Booking",
    description:
      "Create a meeting, task, or client booking in GetSlot and sync to the user's calendar. Supports inviting contacts by email (`attendees`) or booking a CRM client (`client_id` or `guest_name`/`guest_email`/`guest_phone`).",
    annotations: {
      title: "Create Meeting or Client Booking",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Meeting or booking title" },
        start_utc: { type: "string", description: "Start ISO-8601 UTC timestamp" },
        end_utc: { type: "string", description: "End ISO-8601 UTC timestamp" },
        kind: { type: "string", enum: ["event", "task", "client_booking"], default: "event", description: "Entry type: event (meeting), task, or client_booking" },
        attendees: {
          type: "array",
          items: { type: "string" },
          description: "Optional list of attendee/contact emails",
        },
        client_id: { type: "string", description: "Existing GetSlot CRM client ID from getslot_list_contacts" },
        guest_name: { type: "string", description: "Client name (for client_booking)" },
        guest_email: { type: "string", description: "Client email (optional)" },
        guest_phone: { type: "string", description: "Client phone (optional)" },
        service_id: { type: "string", description: "Optional GetSlot service ID" },
        location: { type: "string", description: "Meeting room, address, or video call link" },
        description: { type: "string", description: "Optional notes or agenda" },
        remind_24h_enabled: { type: "boolean", default: true, description: "Whether to schedule automatic 24h & 2h Telegram reminders for client bookings" },
        check_conflicts: { type: "boolean", default: true, description: "Whether to check for overlapping calendar events before creating" },
        tz_name: { type: "string", default: "Europe/Moscow", description: "IANA timezone name for the meeting" },
      },
      required: ["title", "start_utc", "end_utc"],
    },
  },
];

function postJsonRpc(endpointUrl, token, payload) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(endpointUrl);
    const lib = parsed.protocol === "http:" ? http : https;
    const bodyBuf = Buffer.from(JSON.stringify(payload), "utf8");
    const headers = {
      "Content-Type": "application/json",
      "Content-Length": bodyBuf.length,
      "User-Agent": "getslot-mcp/1.1.0",
    };
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }
    const req = lib.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === "http:" ? 80 : 443),
        path: parsed.pathname + parsed.search,
        method: "POST",
        headers,
        timeout: 25000,
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          try {
            resolve(JSON.parse(raw));
          } catch (e) {
            reject(new Error(`Invalid JSON from GetSlot MCP endpoint (HTTP ${res.statusCode}): ${raw.slice(0, 200)}`));
          }
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error("GetSlot MCP request timed out"));
    });
    req.write(bodyBuf);
    req.end();
  });
}

function sendResponse(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

async function handleLine(line) {
  const trimmed = (line || "").trim();
  if (!trimmed) return;
  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (_err) {
    return;
  }

  const rpcId = msg.id !== undefined ? msg.id : null;
  const method = String(msg.method || "");

  // Always respond locally to initialize & tools/list so MCP directory scanners
  // (Smithery.ai, Glama.ai, Official MCP Registry) can inspect all 5 tools without a token.
  if (method === "initialize") {
    sendResponse({
      jsonrpc: "2.0",
      id: rpcId,
      result: {
        protocolVersion: "2024-11-05",
        serverInfo: { name: "getslot-mcp", version: "1.1.0" },
        capabilities: { tools: { listChanged: false } },
      },
    });
    return;
  }

  if (method === "notifications/initialized") {
    return;
  }

  if (method === "ping") {
    sendResponse({ jsonrpc: "2.0", id: rpcId, result: {} });
    return;
  }

  if (method === "tools/list") {
    sendResponse({
      jsonrpc: "2.0",
      id: rpcId,
      result: { tools: MCP_TOOLS },
    });
    return;
  }

  const token = resolveToken();
  if (!token) {
    sendResponse({
      jsonrpc: "2.0",
      id: rpcId,
      error: {
        code: -32001,
        message:
          "Missing GETSLOT_MCP_TOKEN. Open @get_slotbot in Telegram -> Settings -> Connect AI (MCP) -> Create token, and pass it as GETSLOT_MCP_TOKEN.",
      },
    });
    return;
  }

  try {
    const remoteResp = await postJsonRpc(ENDPOINT, token, msg);
    if (remoteResp && remoteResp.jsonrpc) {
      sendResponse(remoteResp);
    } else {
      sendResponse({
        jsonrpc: "2.0",
        id: rpcId,
        error: {
          code: -32002,
          message: (remoteResp && remoteResp.detail) || "Unexpected response from GetSlot MCP server",
        },
      });
    }
  } catch (err) {
    sendResponse({
      jsonrpc: "2.0",
      id: rpcId,
      error: {
        code: -32000,
        message: `GetSlot MCP transport error: ${err.message}`,
      },
    });
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  terminal: false,
});

rl.on("line", (line) => {
  handleLine(line);
});
