# Alta36 MCP

**Le radar de prospection B2B dans Claude, Cursor et Codex.** Alta36 MCP repère les entreprises françaises qui viennent de bouger (reprise, permis accordé, marché remporté, nouvelle direction, hausse de capital, recrutement clé), écarte vos concurrents et prépare quatre textes : script d’appel, note d’invitation LinkedIn, email et brief de rendez-vous. Chaque compte arrive avec le fait daté qui justifie d’écrire cette semaine.

Rien n’est envoyé. Vous appelez et vous écrivez depuis vos outils, et votre assistant retouche chaque brouillon à votre façon.

[Site](https://alta36.com/mcp/) · [Read in English](README.md) · Édité par [Alta36](https://alta36.com/) (ALTA SAS, Paris)

## Essayer en 10 secondes

```bash
npx -y github:Alta-36/alta36-mcp --demo
npx -y github:Alta-36/alta36-mcp --demo coudac.com
```

Sans compte, sans clé, sans appel réseau. La démo lance la même recherche que l’outil MCP et affiche 10 acheteurs avec leur fait daté, puis les quatre angles du premier compte.

## Brancher Alta36 MCP dans votre assistant

Node.js 20 ou plus, et Git : `npx` récupère le paquet sur ce dépôt public, sans compte npm. Sans Git, remplacez `github:Alta-36/alta36-mcp` par `https://github.com/Alta-36/alta36-mcp/archive/refs/heads/main.tar.gz`.

**Claude Code**

```bash
claude mcp add alta36 -- npx -y github:Alta-36/alta36-mcp
```

**Codex CLI**

```bash
codex mcp add alta36 -- npx -y github:Alta-36/alta36-mcp
```

**Cursor** (`.cursor/mcp.json`) et tout client qui lit un bloc `mcpServers`, Claude Desktop compris (`claude_desktop_config.json`) :

```json
{
  "mcpServers": {
    "alta36": { "command": "npx", "args": ["-y", "github:Alta-36/alta36-mcp"] }
  }
}
```

**Extension Claude Desktop** : téléchargez `alta36-mcp.mcpb` sur [alta36.com/mcp](https://alta36.com/mcp/) ou dans les [versions publiées de ce dépôt](https://github.com/Alta-36/alta36-mcp/releases) et ouvrez le fichier.

Puis demandez, au clavier ou à la voix :

> Avec Alta36 MCP, trouve pour Cobatec les sites industriels qui viennent d’obtenir un permis ou de changer de mains. Prépare le script d’appel du premier, puis son message LinkedIn et son email.

## Les outils

| Outil | Ce qu’il rend |
|---|---|
| `trouver_acheteurs` | À partir d’un site, d’un nom d’entreprise ou d’une description de l’offre : le métier reconnu, les concurrents écartés, les déclencheurs suivis et jusqu’à 10 entreprises qui viennent de bouger. Pour chacune, le fait daté, le rôle à joindre (un rôle, jamais un nom deviné), les quatre textes (appel, LinkedIn, email, brief RDV) et cinq variantes du message (complète, directe, en 3 lignes, relance par email, relance LinkedIn). |
| `radar_de_la_semaine` | Le nombre d’entreprises françaises qui ont bougé sur la semaine de l’extrait et les comptes repérés par le radar, par secteur, avec la ville, le fait daté, à qui il profite et les quatre textes. |

Les deux outils sont en lecture seule et idempotents.

## Ce que contient ce paquet

Le paquet tourne en local (`stdio`) et interroge un extrait daté du radar Alta36 (16 décembre 2026) : 8 métiers, 72 comptes rédigés et relus un par un, et le radar de la semaine (6 437 entreprises françaises qui ont bougé du 10 au 16 décembre 2026, 12 comptes affichés). Le radar complet, renouvelé chaque semaine pour votre métier, vient avec l’abonnement.

| Formule | Prix HT | Entreprises prêtes à attaquer |
|---|---|---|
| Essai | 0 € pendant 7 jours, carte demandée, aucun débit pendant l’essai | |
| Solo | 99 € par mois | 1 000 par mois |
| Pro | 390 € par mois | 1 500 par mois |
| Ultra | 590 € par mois | 3 500 par mois |
| Équipe | 990 € par mois | 7 000 par mois |

Abonnement mensuel sans engagement. Détails et essai : [alta36.com/mcp](https://alta36.com/mcp/).

## Confidentialité

Le serveur lit uniquement l’extrait livré dans ce paquet et ne fait aucun appel réseau. Votre assistant traite vos questions et les réponses selon ses propres conditions. Contact : contact@alta36.com.

## Licence

Code sous licence MIT. L’extrait de données daté est fourni pour évaluer le produit dans votre assistant ; voir [LICENSE](LICENSE).
