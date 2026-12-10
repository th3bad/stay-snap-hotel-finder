<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Website preview architecture
- Preserve the approved homepage at the index route; approved public sections use separate content routes with unique head metadata and a shared localized shell.
- Reference hotel media through committed asset pointers and keep source attribution in `src/assets/SOURCES.md` so genuine photography remains traceable.
- Store booking and separate contact/spa requests through validated insert-only TanStack server functions in Lovable Cloud; keep independent inventory confirmation disabled until allocation rules are implemented, because the booking system is not linked to the PMS.
- Keep occupancy pricing rules in a tested client-safe module and require owner-supplied rates before displaying totals, so request collection cannot imply an approved quote.
- Keep language and display preferences in a shared hydration-safe provider so public pages and guest forms remain consistent across navigation.

- Keep fact-sheet room descriptions separate from availability; conflicting category counts are never inventory.
- Keep approved seasonal rates in a client-safe pricing module with nightly date-band lookup and concrete tariff tests; estimates exclude unresolved guest combinations and fees, and never imply booking confirmation.

- Keep Booking.com room-option presentation and source-associated galleries in `RoomCollection`, using the shared room catalog for booking choices; map occupancy options to the approved tariff rather than treating repeated listings as inventory.
