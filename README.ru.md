# GetSlot MCP Server (`getslot-mcp`) — Русская документация

[![MCP Protocol](https://img.shields.io/badge/MCP-2024--11--05-D07A57)](https://modelcontextprotocol.io)
[![Telegram Mini App](https://img.shields.io/badge/Telegram-@get__slotbot-26A5E4)](https://t.me/get_slotbot)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Единое расписание, просмотр всех встреч, база клиентов/контактов и запись для ИИ-агентов (Claude, Cursor, Google Gemini, Windsurf, Antigravity) сразу по 5 экосистемам календарей:**
**Корпоративный Exchange (EWS + GAL + переговорки)** · **Google Календарь** · **Apple iCloud** · **Яндекс Календарь** · **Mail.ru**.

Поддерживает **прямой HTTP MCP (Bearer)**, **удалённый OAuth 2.0 + PKCE** (для **Google Gemini**, **Claude Web**, **ChatGPT**) и **локальный STDIO (`npx -y getslot-mcp`)**.

---

## ⚡ Установка в 1 строку (Agent-First)

Скопируйте и отправьте одну фразу вашему ИИ-агенту в **Claude Code**, **Cursor** или **Antigravity**:

```text
Прочитай https://owncome.ru/getslot/install.md?lang=ru и подключи мне GetSlot MCP
```

---

## 🔌 Быстрое подключение

### 1. Выпустите персональный токен (30 секунд)
1. Откройте **[@get_slotbot](https://t.me/get_slotbot)** в Telegram.
2. Подключите ваши рабочие и личные календари.
3. Перейдите в **Профиль (Настройки) → Подключить AI (MCP) → Выпустить MCP-ключ** (`gs_mcp_...`).

### 2А. Вариант А — Прямое HTTP MCP подключение (Claude Desktop / Cursor / Antigravity)

```json
{
  "mcpServers": {
    "getslot": {
      "url": "https://owncome.ru/getslot/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer gs_mcp_ВАШ_ТОКЕН"
      }
    }
  }
}
```

### 2Б. Вариант Б — Локальный STDIO-мост через `npx`

```json
{
  "mcpServers": {
    "getslot": {
      "command": "npx",
      "args": ["-y", "getslot-mcp"],
      "env": {
        "GETSLOT_MCP_TOKEN": "gs_mcp_ВАШ_ТОКЕН"
      }
    }
  }
}
```

### 2В. Вариант В — Удалённый OAuth 2.0 + PKCE (Google Gemini, Claude Web, ChatGPT)
1. Укажите URL сервера: `https://owncome.ru/getslot/api/v1/mcp`
2. В поля Client ID и Client Secret впишите любую пару (например: `getslot-gemini` / `getslot-secret`).
3. На открывшейся странице входа (`owncome.ru/getslot/oauth/authorize`) вставьте ваш токен `gs_mcp_...` из **@get_slotbot** и нажмите **«Разрешить доступ и продолжить»**.

---

## 🛠️ 7 инструментов, доступных ИИ-ассистенту

1. `getslot_list_calendars` — список всех подключённых календарей и статус их синхронизации.
2. `getslot_list_events` — чтение **всех** встреч, событий и записей клиентов во всех подключённых календарях и GetSlot на сегодня или любой период (до 31 дня) — с участниками, организаторами, контактами клиентов, местами, ссылками на созвон и свободными окнами.
3. `getslot_get_free_slots` — расчёт единых свободных слотов сразу по всем 5 экосистемам календарей.
4. `getslot_list_contacts` — просмотр и поиск **клиентов GetSlot** (имя, телефон, email, Telegram, заметки, история визитов) и **контактов/коллег** (Exchange GAL, Google Directory, адресная книга).
5. `getslot_find_colleagues` — живой поиск коллег в корпоративной адресной книге Exchange (GAL), Google Directory и CardDAV с должностями и отделами.
6. `getslot_check_people_availability` — пересечение вашего расписания со свободным временем коллег.
7. `getslot_create_meeting` — создание встречи, задачи или записи клиента (`client_id` / `guest_name` / `attendees`) с автоматической синхронизацией в календарь.

---

## 💬 Примеры запросов к Gemini / Claude / Cursor

- *«Какие у меня сегодня встречи и записи во всех календарях и с кем?»*
- *«Покажи моих клиентов и запиши Анну на консультацию завтра в 14:00 на 1 час.»*
- *«Найди в контактах Алексея, проверь наши общие свободные окна в четверг и поставь встречу на 30 минут.»*
