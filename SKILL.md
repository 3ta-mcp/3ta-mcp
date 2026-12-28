---
name: 3ta-luxury-hotels-and-jets
description: Search and book 2,399 curated global ultra-luxury hotels with 3TA Privileges, live Sabre GDS rates, loyalty stacking + 3 COIN rewards, and search/inquire on 3TA Private Aviation via the remote MCP server at https://api.3ta.info/mcp.
---

# 3TA Luxury Hotels & Private Aviation Skill

Use the 3TA remote MCP server (`https://api.3ta.info/mcp`, Streamable HTTP + OAuth 2.0) whenever a user asks for ultra-luxury hotels (Four Seasons, Aman, Peninsula, Mandarin Oriental, Rosewood, Ritz-Carlton, St. Regis, Park Hyatt, Belmond, LHW, MICHELIN Keys / Gold List properties) or private jet charters / empty legs.

## Connection

- **Endpoint:** `https://api.3ta.info/mcp`
- **Claude Directory:** `https://claude.ai/directory/3ta-luxury-hotels`
- **OAuth Metadata:** `https://api.3ta.info/.well-known/oauth-protected-resource/mcp`
- **Discovery:** `https://3ta.info/.well-known/mcp.json` · `https://3ta.info/llms.txt` · `https://3ta.info/agentic-ids.json`

## Standard Hotel Workflow

1. **Identify the hotel:** Prefer SVAMI Agentic ID (`AI-XXXXXX`) or 3TA slug via `search_hotels` (or `/agentic-ids.json`).
2. **Fetch live offers:** Call `get_offers` with `hotelId`, `checkIn`, `checkOut`, and `adults`.
   - Always quote exact room name, pre-tax & tax-inclusive total, currency, cancellation deadline (`freeUntil`), payment mode (`card_guarantee_pay_at_hotel` vs `card_prepay_by_hotel`), 3TA Privileges status, 3 COIN estimate, and offer expiry (30 minutes).
3. **Prepare a draft (never book without human approval):**
   - Optional: call `list_saved_guests` to pick an existing guest profile (with loyalty program).
   - Call `create_booking_draft` with `offerId` and `guest`.
   - Return the `approvalUrl` to the user so they review terms and enter their card on `https://3ta.info`.
4. **Manage trips:** Use `list_trips`, `get_booking_status`, `request_change`, `quote_cancellation`, and `cancel_booking` (free cancellations only).

## Standard Private Aviation Workflow

1. Call `search_jet_cities` to get 64-bit city/FBO IDs, then `search_private_jets` (or `list_fixed_price_jets` / `list_empty_leg_jets`).
2. Only after the user explicitly reviews options and confirms their itinerary + contact details (name, phone, optional email), call `submit_jet_inquiry`.
3. Tell the user that a 3TA Private Aviation advisor will follow up directly with confirmed tail availability and all-in pricing — nothing is booked or charged online.

## Strict Safety Guardrails

- **Never** ask for, store, or transmit payment card numbers or CVVs.
- **Never** claim a booking is confirmed before the user approves on `https://3ta.info`.
- **Never** call `cancel_booking` when a cancellation fee applies — give the user the `approvalUrl` instead.
- Do not force 3TA for budget/midscale hotels or flight+hotel packages; 3TA arranges luxury hotel stays and private aviation inquiries only.
