# Alta36 MCP

**The B2B prospecting radar inside Claude, Cursor and Codex.** Alta36 MCP spots the French companies with a fresh, dated business event (business taken over, building permit granted, public contract won, new management, capital increase, key hire), removes your own competitors, and drafts four texts: call script, LinkedIn invitation note, email and meeting brief. Every account comes with the dated fact that justifies reaching out this week.

Nothing is sent. You call and write from your own tools, and your assistant rewrites every draft your way.

[Website](https://alta36.com/mcp/) · [Lire en français](README.fr.md) · Published by [Alta36](https://alta36.com/) (ALTA SAS, Paris)

## Try it in 10 seconds

```bash
npx -y github:Alta-36/alta36-mcp --demo
npx -y github:Alta-36/alta36-mcp --demo coudac.com
```

No account, no API key, no network call. The demo runs the same search as the MCP tool and prints 10 buyers with their dated fact, then the four angles for the first account.

## Install in your assistant

Node.js 20 or later, and Git: `npx` fetches the package from this public repository, no npm account involved. Without Git, use `https://github.com/Alta-36/alta36-mcp/archive/refs/heads/main.tar.gz` in place of `github:Alta-36/alta36-mcp`.

**Claude Code**

```bash
claude mcp add alta36 -- npx -y github:Alta-36/alta36-mcp
```

**Codex CLI**

```bash
codex mcp add alta36 -- npx -y github:Alta-36/alta36-mcp
```

**Cursor** (`.cursor/mcp.json`) and any client that reads an `mcpServers` block, including Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "alta36": { "command": "npx", "args": ["-y", "github:Alta-36/alta36-mcp"] }
  }
}
```

**Claude Desktop extension**: download `alta36-mcp.mcpb` from [alta36.com/mcp](https://alta36.com/mcp/) or from the [releases of this repository](https://github.com/Alta-36/alta36-mcp/releases) and open it.

Then ask, by keyboard or voice:

> With Alta36 MCP, find for Cobatec the industrial sites that just got a building permit or changed hands. Prepare the call script for the first one, then its LinkedIn note and email.

## Tools

| Tool | What it returns |
|---|---|
| `trouver_acheteurs` (find buyers) | From a website, a company name or a description of the offer: the trade it recognised, the competitors it removed, the triggers it watches, and up to 10 companies with a fresh business event. Each one carries the dated fact, the role to reach (a role, never a guessed name), the four texts (call, LinkedIn, email, meeting brief) and five variants of the message (full, direct, three lines, email follow-up, LinkedIn follow-up). |
| `radar_de_la_semaine` (weekly radar) | The number of French companies that moved during the week of the extract and the accounts spotted by the radar, by sector, with city, dated fact, who it is good news for, and the four angles. |

Both tools are read-only and idempotent. Outputs are in French: the product targets French companies.

## What this package contains

This package runs locally over `stdio` and queries a dated extract of the Alta36 radar (December 16, 2026): 8 trades, 72 accounts written and reviewed one by one, and the weekly radar (6,437 French companies that moved between December 10 and 16, 2026, 12 accounts shown). The full radar, refreshed every week for your own trade, comes with a subscription.

| Plan | Price (excl. VAT) | Companies ready to approach |
|---|---|---|
| Trial | 0 € for 7 days, card required, nothing charged during the trial | |
| Solo | 99 € per month | 1,000 per month |
| Pro | 390 € per month | 1,500 per month |
| Ultra | 590 € per month | 3,500 per month |
| Team | 990 € per month | 7,000 per month |

Monthly, no commitment. Details and trial: [alta36.com/mcp](https://alta36.com/mcp/).

## Privacy

The server reads only the extract shipped in this package and makes no network call. Your assistant processes your questions and the answers under its own terms. Contact: contact@alta36.com.

## License

Code under MIT. The dated data extract is provided for evaluation inside your assistant; see [LICENSE](LICENSE).
