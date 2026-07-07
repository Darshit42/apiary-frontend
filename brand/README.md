# Brand

Source-of-truth brand assets, imported from the Claude Design project
**"Logo design for apiary"** (`6f19a1bb-96a0-47ec-8deb-9341c2e932fc`) via the
`claude_design` MCP (DesignSync).

- `Apiary Mark.dc.html` — the canonical mark (amber hexagon + molecular network +
  hollow "A"), a DesignComposer component with tweakable props. This is the design
  source; it is **not** rendered by the app directly.
- The app implements this mark as an inline SVG in
  [`src/components/Logo.tsx`](../src/components/Logo.tsx) — a faithful port of the
  default variant (accent `#F5A623`, dark hex, hollow A stroke 4, network on). The
  brand accent (`--accent: #f5a623`) in `src/styles.css` is taken from here.

To re-sync after the design changes: `/design-login`, then read the file again with
the DesignSync MCP (`get_file` on the path above) and update `Logo.tsx` to match.
