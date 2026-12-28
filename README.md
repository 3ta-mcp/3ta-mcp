<div align="center">
  <a href="https://3ta.info">
    <img src="https://3ta.info/brand/3ta-logo.png" alt="3TA — Simply, Finest" width="160" />
  </a>

  <h1>3TA Luxury Hotel MCP Server — Book Luxury Hotels &amp; Private Jets with Claude, ChatGPT, Cursor &amp; VS Code</h1>

  <p>
    <strong>Official Remote MCP Server, CLI (<code>npx -y 3ta-mcp</code>) &amp; Agent Skill for <a href="https://3ta.info">3TA</a></strong> (<code>https://api.3ta.info/mcp</code>)<br/>
    2,399 Curated Luxury Hotels · 951 Cities · 128 Countries · 10-Group VIP Privileges (No Annual Fee) · 245 MICHELIN-Starred Hotel Restaurants · Private Jet Charters &amp; Empty Legs · Zero Card Data in AI
  </p>

  <p>
    <a href="https://claude.ai/directory/3ta-luxury-hotels"><img src="https://img.shields.io/badge/Claude%20Directory-Official%20Connector-d97757?style=flat-square" alt="Official Claude Directory — 3TA Luxury Hotels" /></a>
    <a href="https://www.npmjs.com/package/3ta-mcp"><img src="https://img.shields.io/npm/v/3ta-mcp?style=flat-square&color=cb3837&label=npm" alt="npm 3ta-mcp" /></a>
    <a href="https://3ta.info"><img src="https://img.shields.io/badge/Website-3ta.info-8b1e3f?style=flat-square" alt="Website 3ta.info" /></a>
    <a href="https://api.3ta.info/mcp"><img src="https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20OAuth%202.0-111111?style=flat-square" alt="MCP Streamable HTTP + OAuth 2.0" /></a>
    <a href="https://3ta.info/hotels/"><img src="https://img.shields.io/badge/Curated%20Hotels-2%2C399%20Properties-2c2c2c?style=flat-square" alt="2,399 Curated Hotels" /></a>
    <a href="https://3ta.info/jets/"><img src="https://img.shields.io/badge/Private%20Aviation-Charter%20%26%20Empty%20Legs-444444?style=flat-square" alt="Private Aviation" /></a>
    <a href="https://3ta.info/zh/"><img src="https://img.shields.io/badge/Languages-EN%20%7C%20%E4%B8%AD%E6%96%87%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E%20%7C%20%ED%95%9C%EA%B5%AD%EC%96%B4-555555?style=flat-square" alt="EN | ZH | JA | KO" /></a>
  </p>

[![M8ven Score](https://m8ven.ai/badge/mcp/3ta-mcp-3ta-mcp-vmyxm9?v=6b329e6310df6399f9af08660c14a039b4ad4a231c567c1c63ccb96f)](https://m8ven.ai/mcp/3ta-mcp-3ta-mcp-vmyxm9?s=readme)

  <p>
    <a href="#quick-specs">Quick Specs</a> ·
    <a href="#tools-15">Tools (15)</a> ·
    <a href="#quick-connect">Quick Connect</a> ·
    <a href="#english">English</a> ·
    <a href="#简体中文">简体中文</a> ·
    <a href="#日本語">日本語</a> ·
    <a href="#한국어">한국어</a> ·
    <a href="./SKILL.md">Agent Skill</a>
  </p>
</div>

---

## Quick Specs

| Spec | Value |
|---|---|
| **Remote MCP Endpoint** | `https://api.3ta.info/mcp` |
| **Transport** | Streamable HTTP (`JSON-RPC 2.0`) |
| **OAuth 2.0 Discovery** | `https://api.3ta.info/.well-known/oauth-protected-resource/mcp` (RFC 9728, PKCE S256, Dynamic Client Registration) |
| **OAuth 2.0 Scopes** | `search`, `guests:read`, `bookings:draft`, `bookings:read`, `bookings:cancel_free` (explicit opt-in), `rewards:read` |
| **npm CLI & Stdio Bridge** | `npx -y 3ta-mcp` · `npx -y 3ta-mcp --config [claude\|cursor\|vscode\|windsurf\|json]` · `--info` · `--tools` |
| **Claude Directory** | [claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels) (Official Anthropic Claude Directory) |
| **Official MCP Registry** | `info.3ta/hotels@1.0.0` ([`server.json`](https://github.com/3ta-mcp/3ta-mcp/blob/main/server.json)) |
| **Website & Setup Guide** | [`https://3ta.info/ai/`](https://3ta.info/ai/) · [`/.well-known/mcp.json`](https://3ta.info/.well-known/mcp.json) · [`/llms.txt`](https://3ta.info/llms.txt) · [`/agentic-ids.json`](https://3ta.info/agentic-ids.json) |
| **Coverage** | **2,399** curated luxury hotels · **951** cities · **128** countries · **10-group** VIP privileges · **245** MICHELIN-starred hotel restaurants · Private Aviation |
| **Concierge & API** | Multilingual AI Concierge (Mr. 3): [`https://3ta.info/mr3/`](https://3ta.info/mr3/) · Developer REST + MCP API: [`https://3ta.info/api/`](https://3ta.info/api/) |
| **Payment Safety** | **Zero Card Data in AI** — agents never handle cards; the traveller always confirms and enters payment details on `https://3ta.info` |

---

## Tools (15)

### Hotel Discovery & Live GDS Rates (2)
| Tool | Access | OAuth Scope | Description |
|---|---|---|---|
| `search_hotels` | Read-only | `search` | Live "from" prices by city/country slug, hotel IDs, or SVAMI Agentic IDs (`AI-XXXXXX`). |
| `get_offers` | Read-only | `search` | Live rooms, 3TA Privileges rates, cancellation rules, and 3 COIN estimates for one hotel (30-min expiry). |

### Bookings & Trips (6)
| Tool | Access | OAuth Scope | Description |
|---|---|---|---|
| `create_booking_draft` | Draft (Write) | `bookings:draft` | Prepare a booking draft returning an `approvalUrl` for human confirmation & card entry on `3ta.info`. |
| `get_booking_status` | Read-only | `bookings:read` | Check status of a confirmed booking (`orderNumber`) or pending draft (`draftId`). |
| `list_trips` | Read-only | `bookings:read` | List upcoming, past, cancelled, or all trips for the signed-in account. |
| `request_change` | Write | `bookings:draft` | Request date, room, or special-request changes on an existing booking. |
| `quote_cancellation` | Read-only | `bookings:read` | Quote current cancellation fee and free-cancellation deadline (`freeUntil`). |
| `cancel_booking` | Destructive | `bookings:cancel_free` | Cancel a booking **only when free to cancel** (`bookings:cancel_free` opt-in required). |

### Member & 3 COIN (2)
| Tool | Access | OAuth Scope | Description |
|---|---|---|---|
| `list_saved_guests` | Read-only | `guests:read` | Account's saved guest profiles (names, loyalty programme, and masked last 4 digits only). |
| `get_3coin` | Read-only | `rewards:read` | Check 3 COIN tier, available/pending balance, and recent ledger events. |

### Private Aviation (5)
| Tool | Access | OAuth Scope | Description |
|---|---|---|---|
| `search_jet_cities` | Read-only | `search` | Look up private aviation cities and FBO airports (name, IATA, or ICAO) for 64-bit IDs. |
| `search_private_jets` | Read-only | `search` | Query live indicative private jet charter aircraft and USD pricing (one-way, round-trip, up to 15-leg multi-city). |
| `list_fixed_price_jets` | Read-only | `search` | List curated North America & Europe fixed-price private charter routes. |
| `list_empty_leg_jets` | Read-only | `search` | List global empty-leg repositioning flights with indicative USD pricing. |
| `submit_jet_inquiry` | Write | OAuth bearer | Submit a private aviation proposal inquiry **only after explicit user confirmation** (nothing booked or charged online). |

---

## Multilingual Overview (EN / 中文 / 日本語 / 한국어)

### English
**3TA** ([3ta.info](https://3ta.info)) is a global AI-native luxury hotel & private aviation platform (not a single hotel property) curating **2,399 luxury hotels across 951 cities and 128 countries** — including Four Seasons, Aman, The Peninsula, Mandarin Oriental, Rosewood, The Ritz-Carlton, St. Regis, Park Hyatt, Belmond, Capella, Six Senses, and The Leading Hotels of the World (LHW) — home to **245 MICHELIN-starred hotel restaurants**, plus private jet charters & empty-leg flights.
- **Luxury Hotel Perks (No Annual Fee) — 10-Group VIP Privileges:** Complimentary daily breakfast for two, up to US$100 hotel credit, room upgrade subject to availability, early check-in & late check-out on eligible luxury rates.
- **Direct Sabre GDS live rates, pay at hotel:** Zero 3TA markup. A card guarantees the room (or the hotel charges prepaid rates directly); **3TA never charges the card**.
- **Stack Official Hotel Points + Never-Expiring 3 COIN:** Keep your hotel loyalty points & elite nights (World of Hyatt, Marriott Bonvoy, Hilton Honors, IHG One Rewards, ALL Accor, Shangri-La Circle, LHW, Preferred, GHA) **plus earn 3%–6% in never-expiring 3 COIN** (100 3 COIN = US$1).
- **Zero Card Data in AI & Zero PCI Burden:** AI agents (Claude, ChatGPT, Cursor, VS Code, or **Mr. 3** at `https://3ta.info/mr3/`) search, quote, and create a booking draft (`approvalUrl`); the traveller always confirms final terms and enters their card on `https://3ta.info`.
- **One-Click Install on Claude:** Listed in the official Anthropic Claude Directory ([claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels)), or connect directly via `https://api.3ta.info/mcp` / `npx -y 3ta-mcp`.

### 简体中文
**3TA 奢华酒店 MCP 服务器**（[3ta.info/zh/ai/](https://3ta.info/zh/ai/)）是面向人与 AI 智能体打造的全球顶奢酒店与私人包机预订平台，严选全球 **128 个国家/地区、951 座城市的 2,399 家奢华酒店**（四季、安缦、半岛、文华东方、瑰丽、丽思卡尔顿、瑞吉、柏悦、Belmond、嘉佩乐、六善、LHW 立鼎世等，涵盖 **245 家米其林星级酒店餐厅**）及 **3TA 私人包机**（包机实时询价、欧美一口价航线、全球特惠调机）。
- **十大奢华酒店集团礼遇（零年费）**：适用奢华协议价含每日双人早餐、最高 US$100 酒店消费额度、视房态免费升房、提前入住与延迟退房。
- **直连 Sabre GDS 实时房价、到店现付**：不加价，信用卡仅用于向酒店担保（预付价由酒店按条款扣款），**3TA 绝不扣款**。
- **双重积分叠加**：预订带入酒店常旅客卡号同步累积凯悦/万豪/希尔顿/IHG/雅高/香格里拉/LHW/Preferred/GHA 官方积分与房晚，**额外再享 3%–6% 永不过期 3 COIN 返点**（100 3 COIN = US$1）。
- **Zero Card Data in AI（零卡号触碰 AI）**：AI 仅查房、比价、生成预订草稿链接（`approvalUrl`），住客本人前往 `3ta.info` 确认价格、条款并输入银行卡，AI 永不接触卡号，开发者亦享零 PCI 卡号合规负担。
- **Anthropic 官方 Claude 目录一键安装**：已正式上架 Claude 官方目录（[claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels)），也可直接接入原生端点 `https://api.3ta.info/mcp` 或使用 `npx -y 3ta-mcp`。

### 日本語
**3TA ラグジュアリーホテル MCP サーバー**（[3ta.info/ja/ai/](https://3ta.info/ja/ai/)）は、世界 **128か国・951都市から厳選された 2,399軒のラグジュアリーホテル**（フォーシーズンズ、アマン、ペニンシュラ、マンダリン オリエンタル、ローズウッド、リッツ・カールトン、セントレジス、パーク ハイアット、ベルモンド、LHW など、**245軒のミシュラン星付きホテルレストラン**を併設）と**プライベートジェット・エンプティレッグ検索**を提供する、Claude・ChatGPT・Cursor・VS Code 対応の公式リモート MCP サーバーです。
- **10大ホテルグループ VIP 特典（年会費無料）**：対象レートにて毎日の2名様朝食、最大 US$100 ホテルクレジット、空室状況に応じたアップグレード、アーリーチェックイン・レイトチェックアウト付き。
- **Sabre GDS 直結リアルタイム料金・現地払い**：上乗せなし。3TA がカードに課金することはありません。
- **ホテル公式ポイント＋有効期限なし 3 COIN の二重取り**：ホテル会員ポイント・宿泊実績（Hyatt / Marriott / Hilton / IHG / Accor / Shangri-La 等）に加え、税前宿泊料の **3%〜6% の 3 COIN**（有効期限なし）を獲得。
- **Zero Card Data in AI（AI にカード情報を渡さない設計）**：AI は空室検索・見積もり・予約下書き（`approvalUrl`）作成までを担当し、最終確認とカード入力は必ずご本人が `3ta.info` 上で行います。
- **Anthropic 公式 Claude ディレクトリでワンクリック導入**：Claude 公式ディレクトリ（[claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels)）から直接追加できるほか、ネイティブエンドポイント `https://api.3ta.info/mcp` または `npx -y 3ta-mcp` でも接続できます。

### 한국어
**3TA 럭셔리 호텔 MCP 서버**([3ta.info/ko/ai/](https://3ta.info/ko/ai/))는 **3TA는 단일 호텔이 아닌 전 세계 2,399곳 엄선 럭셔리 호텔 플랫폼**으로, 128개국 951개 도시의 최상급 호텔(포시즌스, 아만, 페닌슐라, 만다린 오리엔탈, 로즈우드, 리츠칼튼, 세인트 레지스, 파크 하얏트, 벨몬드, LHW 등, **245곳 미쉐린 스타 호텔 레스토랑** 포함)과 **프라이빗 제트 전세기 및 엠티레그**를 지원하는 Claude·ChatGPT·Cursor·VS Code 대응 공식 원격 MCP 서버입니다.
- **10대 럭셔리 호텔 그룹 VIP 혜택 (연회비 없음)**: 해당 요금 예약 시 매일 2인 무료 조식, 최대 US$100 호텔 크레딧, 객실 업그레이드(가능 시), 얼리 체크인 및 레이트 체크아웃 제공.
- **Sabre GDS 직연동 실시간 요금 · 현장 결제**: 추가 마크업 없으며, 3TA는 절대 카드를 직접 청구하지 않습니다.
- **호텔 공식 포인트 + 유효기간 없는 3 COIN 중복 적립**: 호텔 멤버십 포인트 및 숙박 실적(하얏트·메리어트·힐튼·IHG·아코르·샹그릴라 등)과 함께 세전 객실 요금의 **3%~6% 3 COIN**(유효기간 없음) 추가 적립.
- **Zero Card Data in AI (AI에 카드 정보 미전달)**: AI는 검색·견적·예약 초안(`approvalUrl`) 생성만 수행하며, 최종 확정과 카드 입력은 항상 여행자가 `3ta.info`에서 직접 진행합니다.
- **Anthropic 공식 Claude 디렉토리 원클릭 설치**: 공식 Claude 디렉토리([claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels))에서 바로 연결하거나 네이티브 엔드포인트 `https://api.3ta.info/mcp` 및 `npx -y 3ta-mcp`로 연동할 수 있습니다.

---

## Quick Connect

### npm CLI & Stdio Bridge (`npx -y 3ta-mcp`)
Use the zero-dependency `3ta-mcp` CLI to bridge stdio-only MCP clients to `https://api.3ta.info/mcp` (via `mcp-remote`), inspect endpoints & tools, or generate copy-paste client configs:

```bash
# Bridge a stdio MCP client to https://api.3ta.info/mcp
npx -y 3ta-mcp

# Generate ready-to-paste client configuration JSON
npx -y 3ta-mcp --config claude
npx -y 3ta-mcp --config cursor
npx -y 3ta-mcp --config vscode
npx -y 3ta-mcp --config windsurf

# Inspect endpoint, OAuth discovery, Registry ID, and all 15 tools
npx -y 3ta-mcp --info
npx -y 3ta-mcp --tools --json
```

### Claude Code
```bash
claude mcp add --transport http 3ta https://api.3ta.info/mcp
```

### Claude (claude.ai / Claude Desktop / Mobile)
**Option 1 — Official Anthropic Claude Directory (Recommended — One-Click Install):**
Install **3TA Luxury Hotels** directly from the official Claude Directory:
- [https://claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels)

**Option 2 — Native Remote MCP (Custom Connector):** Open **Settings → Connectors → Add custom connector** and paste:
```text
https://api.3ta.info/mcp
```

**Option 3 — Claude Desktop (`claude_desktop_config.json` stdio bridge):**
```json
{
  "mcpServers": {
    "3ta": {
      "command": "npx",
      "args": ["-y", "3ta-mcp"]
    }
  }
}
```

### ChatGPT / OpenAI
Open **Settings → Apps & Connectors**, enable **Developer mode**, choose **Create**, and paste:
```text
https://api.3ta.info/mcp
```

### Cursor (`.cursor/mcp.json`)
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

### VS Code (`.vscode/mcp.json`)
```json
{
  "servers": {
    "3ta": {
      "type": "http",
      "url": "https://api.3ta.info/mcp"
    }
  }
}
```

### Windsurf (`mcp_config.json`)
```json
{
  "mcpServers": {
    "3ta": {
      "serverUrl": "https://api.3ta.info/mcp"
    }
  }
}
```

### DeepSeek / ModelScope (魔搭) / WorkBuddy / Grok / Any MCP Client
Configure a remote **Streamable HTTP** MCP server:
- **URL:** `https://api.3ta.info/mcp`
- **Transport:** `streamable-http`
- **Authentication:** OAuth 2.0 (auto-discovered via `https://api.3ta.info/.well-known/oauth-protected-resource/mcp`)

---

## Hotel Identification: SVAMI Agentic ID (AID)

Every 3TA hotel carries a permanent **SVAMI Agentic ID** (`AI-XXXXXX`, canonical resolver `https://mytour.travel/aid/{aid}`). Every hotel tool accepts either the AID or the 3TA slug. Full index: [https://3ta.info/agentic-ids.json](https://3ta.info/agentic-ids.json).

---

## Agent Skill & Registry Metadata

- Official Claude Directory: [https://claude.ai/directory/3ta-luxury-hotels](https://claude.ai/directory/3ta-luxury-hotels)
- Agent Skill: [`SKILL.md`](./SKILL.md)
- MCP Registry Manifest: [`server.json`](https://github.com/3ta-mcp/3ta-mcp/blob/main/server.json) (`info.3ta/hotels@1.0.0`)
- MCP Config & Grok Plugin: [`.mcp.json`](https://github.com/3ta-mcp/3ta-mcp/blob/main/.mcp.json) · [`.grok-plugin/plugin.json`](https://github.com/3ta-mcp/3ta-mcp/blob/main/.grok-plugin/plugin.json)

---

## Legal & Support

- Website: [https://3ta.info](https://3ta.info) · [中文](https://3ta.info/zh/) · [日本語](https://3ta.info/ja/) · [한국어](https://3ta.info/ko/)
- Terms & Privacy: [Terms of Use & Booking](https://3ta.info/terms/) · [Privacy Policy](https://3ta.info/privacy/) · [Developer Terms](https://3ta.info/developer-terms/)
- Contact: `cservice@3ta.info` · Operated by 3TA Tourism Management Limited (香港智叁旅業有限公司, Hong Kong, BR 75488124)
