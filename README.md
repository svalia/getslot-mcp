# GetSlot MCP Server (`getslot-mcp`)

[![MCP Protocol](https://img.shields.io/badge/MCP-2024--11--05-D07A57)](https://modelcontextprotocol.io)
[![Telegram Mini App](https://img.shields.io/badge/Telegram-@get__slotbot-26A5E4)](https://t.me/get_slotbot)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Unified Calendar Events, CRM Clients, Contacts & Scheduling for AI Agents across 5 Calendar Ecosystems:**
**Corporate Exchange (EWS + GAL + RoomLists)** · **Google Calendar** · **Apple iCloud** · **Yandex Calendar** · **Mail.ru**.

Supports **Direct Remote HTTP (Bearer)**, **Remote OAuth 2.0 + PKCE** (for **Google Gemini**, **Claude Web**, **ChatGPT**), and **Local STDIO (`npx -y getslot-mcp`)**.

---

## ⚡ 5-Second Agent-First Install

Paste this single line into **Claude Code**, **Cursor**, **Windsurf**, or **Antigravity**:

```text
Read https://owncome.ru/getslot/install.md?lang=en and connect GetSlot MCP for me
```

---

## 🔌 Quick Setup

### 1. Issue Your Personal Token (30 seconds)
1. Open **[@get_slotbot](https://t.me/get_slotbot)** in Telegram.
2. Connect your calendars once (Exchange, Google, Apple iCloud, Yandex, Mail.ru).
3. Go to **Profile (Settings) → Connect AI (MCP) → Issue MCP token** (`gs_mcp_...`).

### 2A. Option A — Direct Remote HTTP MCP (Claude Desktop / Cursor / Antigravity)

```json
{
  "mcpServers": {
    "getslot": {
      "url": "https://owncome.ru/getslot/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer gs_mcp_YOUR_PERSONAL_TOKEN"
      }
    }
  }
}
```

### 2B. Option B — Local `npx` STDIO Bridge

```json
{
  "mcpServers": {
    "getslot": {
      "command": "npx",
      "args": ["-y", "getslot-mcp"],
      "env": {
        "GETSLOT_MCP_TOKEN": "gs_mcp_YOUR_PERSONAL_TOKEN"
      }
    }
  }
}
```

### 2C. Option C — Remote OAuth 2.0 + PKCE (Google Gemini, Claude Web, ChatGPT)
1. Enter Server URL: `https://owncome.ru/getslot/api/v1/mcp`
2. Enter any Client ID & Client Secret pair (for example: `getslot-gemini` / `getslot-secret`).
3. On the authorization page (`owncome.ru/getslot/oauth/authorize`), paste your `gs_mcp_...` token from **@get_slotbot** and click **Allow access & continue**.

---

## 🛠️ 7 Tools Exposed to Your AI Assistant

| Tool | What It Does |
| :--- | :--- |
| `getslot_list_calendars` | Lists all connected calendar accounts (Exchange EWS, Google, Apple iCloud, Yandex, Mail.ru) and their real-time sync state. |
| `getslot_list_events` | Reads **all** scheduled meetings, calendar events, and client bookings across all connected calendars & GetSlot for today or any date range (up to 31 days), including attendees, organizers, client contacts, locations, join links, and free windows. |
| `getslot_get_free_slots` | Computes unified open booking slots across **all** connected calendars simultaneously. |
| `getslot_list_contacts` | Lists or searches your **GetSlot CRM clients** (name, phone, email, Telegram username, notes, visit history) and **contacts/colleagues** (Exchange GAL, Google Directory, cached contacts). |
| `getslot_find_colleagues` | Searches your corporate **Exchange Global Address List (GAL)**, Google Directory, and CardDAV contacts by name, email, job title, or department. |
| `getslot_check_people_availability` | Intersects your free/busy schedule with one or more invited colleagues in a given date and UTC window. |
| `getslot_create_meeting` | Creates a meeting, task, or client booking (`client_id` / `guest_name` / `attendees`) in GetSlot and syncs it back to your primary calendar. |

---

## 💬 Example Prompts You Can Ask Gemini / Claude / Cursor

- *"What meetings and client appointments do I have today across all my calendars, and who am I meeting with?"*
- *"Show my clients list and book a 60-minute consultation with Anna tomorrow at 14:00."*
- *"Check my unified free slots for tomorrow (45-minute window) across my work Exchange and personal Google + iCloud calendars."*
- *"Find Alexey from the Product department in our corporate GAL and book a 30-minute meeting on Thursday when both of us are free."*

---

## 🔒 Architecture & Security Boundary

- **Thin Open-Source Bridge**: This public repository contains **only** the zero-dependency MCP protocol bridge (`bin/getslot-mcp.js`) and registry manifests (`server.json`, `smithery.yaml`, `glama.json`).
- **Zero Credential Exposure**: Your Exchange EWS credentials, CalDAV app passwords, and OAuth refresh tokens never leave the encrypted GetSlot vault (`AES-256-GCM`) and are never transmitted to the LLM.
- **Instant Revocation**: You can revoke any `gs_mcp_...` token in 1 tap inside **[@get_slotbot](https://t.me/get_slotbot)**.
