# 3TA MCP Server — Luxury Hotels & Private Aviation

[![Website](https://img.shields.io/badge/Website-3ta.info-8b1e3f)](https://3ta.info)
[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20OAuth%202.0-111111)](https://api.3ta.info/mcp)
[![Hotels](https://img.shields.io/badge/Luxury%20Hotels-2%2C393%20Curated-333333)](https://3ta.info/hotels/)
[![Languages](https://img.shields.io/badge/Languages-EN%20%7C%20ZH%20%7C%20JA%20%7C%20KO-555555)](https://3ta.info/zh/)

> **Remote MCP server for [3TA](https://3ta.info)** — 2,393 hand-picked ultra-luxury hotels across 949 cities & 128 countries (Four Seasons, Aman, The Peninsula, Mandarin Oriental, Rosewood, Ritz-Carlton, St. Regis, Park Hyatt, Belmond, LHW, etc.) and **3TA Private Aviation** (charter, fixed-price routes, empty legs).

- **Remote MCP Endpoint:** `https://api.3ta.info/mcp` (Streamable HTTP, JSON-RPC 2.0)
- **OAuth 2.0 Discovery (RFC 9728):** `https://api.3ta.info/.well-known/oauth-protected-resource/mcp`
- **Machine Discovery:** `https://3ta.info/.well-known/mcp.json` · `https://3ta.info/llms.txt` · `https://3ta.info/agentic-ids.json`

---

## Why 3TA for AI Agents

- **3TA Privileges on luxury programs:** Complimentary daily breakfast for two, up to US$100 hotel credit, room upgrade subject to availability, early check-in & late check-out on eligible rates.
- **Direct Sabre GDS live rates, pay at hotel:** Real-time hotel inventory with zero 3TA markup. A card guarantees the room (or the hotel charges prepaid rates under rate terms); **3TA never charges the card**.
- **Stackable rewards ("Points on top of points"):** Guests pass their hotel loyalty number (World of Hyatt, Marriott Bonvoy, Hilton Honors, IHG One Rewards, ALL Accor, Shangri-La Circle, LHW, Preferred, GHA) to earn hotel points/nights **plus 3%–6% in 3 COIN** (3–6 coins per US$1 pre-tax room rate; 100 3 COIN = US$1; never expire).
- **Zero-card-handling security:** AI agents search, quote, and create a booking draft returning an `approvalUrl`. The traveller always reviews final price/terms and enters their payment card directly on `https://3ta.info`. Agents never see or transmit card numbers.
- **4 Languages:** English, Simplified Chinese (`zh`), Japanese (`ja`), and Korean (`ko`).

---

## Quick Connect

### Claude Code
```bash
claude mcp add --transport http 3ta https://api.3ta.info/mcp
```

### Claude (claude.ai / Claude Desktop / Mobile)
Open **Settings → Connectors → Add custom connector** and paste:
```text
https://api.3ta.info/mcp
```

### ChatGPT / OpenAI
Open **Settings → Apps & Connectors**, enable **Developer mode**, choose **Create**, and paste:
```text
https://api.3ta.info/mcp
```

### Cursor & VS Code (JSON Config)
```json
{
  "mcpServers": {
    "3ta": {
      "type": "http",
      "url": "https://api.3ta.info/mcp"
    }
  }
}
```

### DeepSeek / ModelScope (魔搭) / WorkBuddy / Any Streamable HTTP MCP Client
Configure a remote Streamable HTTP MCP server pointing to:
- **URL:** `https://api.3ta.info/mcp`
- **Transport:** `streamable-http`
- **Authentication:** OAuth 2.0 (auto-discovered via `https://api.3ta.info/.well-known/oauth-protected-resource/mcp`)

Human setup guide: [https://3ta.info/ai/](https://3ta.info/ai/)

---

## Tools (15)

### Luxury Hotels (10)
| Tool | Description |
|---|---|
| `search_hotels` | Search live "from" prices by city/country slug or hotel IDs / SVAMI Agentic IDs (`AI-XXXXXX`). |
| `get_offers` | Get live room categories, 3TA Privileges rates, cancellation rules, and 3 COIN estimates for one hotel. |
| `list_saved_guests` | List the signed-in account's saved guest profiles (names, loyalty program, last 4 digits only). |
| `create_booking_draft` | Prepare a booking draft and return an `approvalUrl` for the traveller to review and confirm on `3ta.info`. |
| `get_booking_status` | Poll status of a confirmed booking (`orderNumber`) or pending draft (`draftId`). |
| `list_trips` | List upcoming, past, cancelled, or all bookings for the account. |
| `request_change` | Request date, room, or special-request changes on an existing booking. |
| `quote_cancellation` | Check current cancellation fee and free-cancellation deadline (`freeUntil`). |
| `cancel_booking` | Cancel a booking **only when free to cancel** (`bookings:cancel_free` scope required). |
| `get_3coin` | Check the account's 3 COIN tier, balance, pending coins, and recent ledger events. |

### Private Aviation (5)
| Tool | Description |
|---|---|
| `search_jet_cities` | Look up private aviation cities and FBO airports (IATA/ICAO/name) for 64-bit IDs. |
| `search_private_jets` | Query live indicative private jet charter aircraft and USD pricing (one-way, round-trip, multi-leg). |
| `list_fixed_price_jets` | List curated North America & Europe fixed-price private charter routes. |
| `list_empty_leg_jets` | List global empty-leg repositioning flights with indicative pricing. |
| `submit_jet_inquiry` | Submit a private aviation proposal request **only after explicit user confirmation** (no card data, no online charge). |

---

## Hotel Identification: SVAMI Agentic ID (AID)

Every 3TA hotel has a permanent **SVAMI Agentic ID** (`AI-XXXXXX`, canonical resolver `https://mytour.travel/aid/{aid}`). All hotel tools accept either the AID or the 3TA hotel slug. Download the full directory at [https://3ta.info/agentic-ids.json](https://3ta.info/agentic-ids.json).

---

## Agent Skill

This repository also ships [`SKILL.md`](./SKILL.md) for AI agent frameworks that load skills directly.

---

## 中文简介（3TA 顶奢酒店与私人包机远程 MCP）

- **官方远程 MCP 地址**：`https://api.3ta.info/mcp`（Streamable HTTP + OAuth 2.0）
- **覆盖资源**：全球 **2,393 家精选顶奢酒店**（四季、安缦、半岛、文华东方、瑰丽、丽思卡尔顿、瑞吉、柏悦、Belmond、LHW 等，覆盖 128 个国家/地区、949 座城市）及 **3TA 私人包机**（包机报价、欧美一口价航线、全球空腿调机）。
- **核心权益**：
  1. **3TA 礼遇**：适用协议价享免费双早、最高 US$100 酒店消费额度、视房态升房及提前入住/延迟退房；
  2. **直连 GDS 实时价、到店现付**：不加价、3TA 绝不向信用卡扣款；
  3. **积分叠加**：可同步累积酒店常旅客积分/房晚 + 额外获得 3%–6% 的 **3 COIN**（100 3 COIN = US$1，永不过期）；
  4. **零卡号安全边界**：AI 仅负责查房、比价与创建预订草稿，返回 `approvalUrl` 由住客本人前往 `3ta.info` 确认价格、条款并输入银行卡。

---

## Links & Legal

- Website: [https://3ta.info](https://3ta.info) ([中文](https://3ta.info/zh/) · [日本語](https://3ta.info/ja/) · [한국어](https://3ta.info/ko/))
- AI & MCP Guide: [https://3ta.info/ai/](https://3ta.info/ai/)
- `llms.txt`: [https://3ta.info/llms.txt](https://3ta.info/llms.txt)
- Terms of Use & Booking: [https://3ta.info/terms/](https://3ta.info/terms/) · [Privacy Policy](https://3ta.info/privacy/) · [Developer Terms](https://3ta.info/developer-terms/)
- Support: `cservice@3ta.info` · Operated by 3TA Tourism Management Limited (Hong Kong, BR 75488124)
