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

## Application structure
- Use native MathML only for formula presentation, with React JSX declarations; keep mathematical rendering independent of calculations and avoid additional runtime libraries.
- Keep physics calculations and the reusable episode catalog in a browser-safe domain module, separate from SVG visuals, so scientific rules can be tested independently.
- Mount learning state in a root provider; keep activity state across area navigation and persist only earned progress to browser storage, as this version is offline and account-free.
- Keep each content area in its own TanStack route and share the navigation shell and five pedagogical stages across the experience.
- Keep orbital reference data and circular-orbit equations in the browser-safe orbital domain module; animate a schematic SVG independently of calculated speeds to avoid implying physical scale.
- Select the two space activities within Discoveries using shared root-held transient state; orbital feedback never calls the earned-progress award or storage functions, preserving the existing reward contract.
- Keep the loop-the-loop energy model in the browser-safe coaster domain module; the SVG uses real metre proportions and stops animation at the model's predicted contact-loss angle, never inventing post-failure motion.
- Each rewarded activity has its own ID awarding 10 XP once; stored progress is rebuilt only from known IDs so XP cannot be inflated.
- Keep the Doppler model (moving source, observer at rest in still air) in the browser-safe doppler domain module; the SVG wavefront spacing keeps the true v/c ratio while time is slowed, and no audio is played.
- Keep the time-dilation model (single ship, inertial frames, 0–0.95c, proper time fixed at 1 h) in the browser-safe relativity domain module; the ship animation is schematic and bars compare intervals between the same two events, never a round trip.
- Keep the photoelectric model (hypothetical metal, φ fixed at 2.0 eV, frequency in units of 10¹⁴ Hz) in the browser-safe photoelectric domain module; Kmax depends only on frequency, intensity only scales the schematic electron count, and no emission reports Kmax as not applicable rather than zero.
