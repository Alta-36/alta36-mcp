#!/usr/bin/env node
'use strict';
// Alta36 MCP : serveur MCP local (stdio), sans dépendance, sans clé, sans appel réseau.
// Il interroge un extrait daté du radar Alta36 livré avec le paquet.
const path = require('node:path');
const readline = require('node:readline');
const lib = path.join(__dirname, '..', 'lib');
require(path.join(lib, 'data.js'));
require(path.join(lib, 'domaines.js'));
require(path.join(lib, 'moteur.js'));
require(path.join(lib, 'radar.js'));
require(path.join(lib, 'angles.js'));

const VERSION = require(path.join(__dirname, '..', 'package.json')).version;
const A = globalThis.Alta36, ANG = globalThis.Alta36Angles, R = globalThis.radarAlta36;
const EXTRAIT = 'extrait du 16 décembre 2026';
const SITE = 'https://alta36.com/mcp/';

const tools = [{
  name: 'trouver_acheteurs',
  title: 'Trouver les acheteurs qui viennent de bouger',
  description: 'À partir du site ou du métier d’une entreprise française, déduit ses acheteurs, écarte ses concurrents et rend jusqu’à 10 entreprises qui viennent de bouger (' + EXTRAIT + '), chacune avec le fait daté, le rôle à joindre et quatre angles prêts : script d’appel, note d’invitation LinkedIn, email et brief de rendez-vous, plus l’email en cinq versions. Distinguer la date de publication, la date du permis ou celle du relevé de poste. Le besoin reste à confirmer avec chaque compte : proposer les textes comme brouillons et les retravailler à la demande. Aucun message n’est envoyé.',
  annotations: { title: 'Trouver les acheteurs qui viennent de bouger', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    site: { type: 'string', maxLength: 400, description: 'Site, nom de l’entreprise ou description de son offre (ex. cobatec.fr, « Coudac », « éditeur ERP pour PME »).' },
    metier: { type: 'string', enum: Object.keys(A.offres), description: 'Métier à forcer quand le site ne suffit pas.' },
    filtre: { type: 'string', maxLength: 90, description: 'Entreprise, fait ou événement à garder (ex. « capital », « permis », un nom).' },
    limite: { type: 'integer', minimum: 1, maximum: 10, description: 'Nombre d’entreprises, 10 au plus.' }
  } }
}, {
  name: 'radar_de_la_semaine',
  title: 'Radar de la semaine',
  description: 'Rend le volume d’entreprises françaises qui ont bougé sur la semaine de l’extrait et les comptes repérés par le radar, avec le secteur, la ville, le fait daté, à qui le compte profite, le rôle à joindre et les quatre angles prêts. Filtrable par secteur.',
  annotations: { title: 'Radar de la semaine', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    secteur: { type: 'string', enum: [...new Set(R.entrees.map(e => e.secteur))], description: 'Secteur à garder.' }
  } }
}];

const angles = (row, nom) => ({
  appel: ANG.texteBrut(row, 'appel', nom),
  linkedin: ANG.texteBrut(row, 'linkedin', nom),
  email: ANG.texteBrut(row, 'email', nom),
  brief_rdv: ANG.texteBrut(row, 'rdv', nom)
});

function verifier(args, tool) {
  const props = tool.inputSchema.properties;
  if (args === null || typeof args !== 'object' || Array.isArray(args)) throw new TypeError('Les critères doivent être un objet.');
  for (const [k, v] of Object.entries(args)) {
    const p = props[k];
    if (!p) throw new TypeError('Critère inconnu : ' + k);
    if (p.type === 'string' && (typeof v !== 'string' || v.length > (p.maxLength || 400))) throw new TypeError('Critère invalide : ' + k);
    if (p.enum && !p.enum.includes(v)) throw new TypeError('Valeur inconnue pour ' + k + ' : ' + v);
    if (p.type === 'integer' && (!Number.isInteger(v) || v < p.minimum || v > p.maximum)) throw new TypeError('Critère invalide : ' + k);
  }
}

async function trouverAcheteurs(args) {
  verifier(args, tools[0]);
  const { metier, site = '', filtre = '', limite = 10 } = args;
  const result = await A.identify(site, metier);
  if (!result.key) return { precision: 'Quel métier souhaitez-vous tester ?', metiers: Object.keys(A.offres), extrait: EXTRAIT };
  const { activite, exclusions, signals, rows, name } = result;
  const entreprises = rows.filter(r => A.fold([r.nom, r.fait, r.signal].join(' ')).includes(A.fold(filtre)))
    .slice(0, limite).map(r => ({
      nom: r.nom, signal: r.signal, fait: r.fait, date: r.date, quand: ANG.quand(r),
      a_joindre: ANG.role(r), objet: r.objet,
      angles: angles(r, name),
      email: A.message(r, name),
      versions: { directe: A.message(r, name, 'direct'), trois_lignes: A.message(r, name, 'court'),
        relance_email: A.message(r, name, 'relance'), linkedin: A.message(r, name, 'linkedin') },
      pourquoi: { enjeu: r.enjeu, offre: r.offre }
    }));
  return { entreprise: name || null, activite, concurrents_ecartes: exclusions, signaux: signals, extrait: EXTRAIT, entreprises };
}

function radarDeLaSemaine(args) {
  verifier(args, tools[1]);
  const comptes = R.entrees.filter(e => !args.secteur || e.secteur === args.secteur).map(e => {
    const row = A.offres[e.metier].lignes.find(r => r.nom === e.nom);
    return { nom: e.nom, secteur: e.secteur, ville: e.ville + ' (' + e.dep + ')', pour: e.pour,
      fait: row.fait, date: row.date, quand: ANG.quand(row), a_joindre: ANG.role(row), angles: angles(row, '') };
  });
  return { semaine: R.semaine, extrait: EXTRAIT, comptes };
}

const INSTRUCTIONS = 'Alta36 MCP repère les entreprises françaises qui viennent de bouger (reprise, permis accordé, marché remporté, nouvelle direction, hausse de capital, recrutement clé) et prépare l’angle d’attaque sur le canal choisi. Commencer par trouver_acheteurs avec le site ou le métier de l’utilisateur. Citer le fait et sa date tels quels, ne jamais inventer de chiffre ni de nom de personne : le rôle à joindre est un rôle. Les textes sont des brouillons à relire ; rien n’est envoyé. Cette version locale interroge un ' + EXTRAIT + ' ; le radar complet, renouvelé chaque semaine, est sur ' + SITE;

async function respond(message) {
  const { id, method, params } = message;
  if (id === undefined) return; // notifications
  const send = payload => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, ...payload }) + '\n');
  switch (method) {
    case 'initialize': {
      const versions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
      const version = params?.protocolVersion;
      return send({ result: { protocolVersion: versions.includes(version) ? version : versions[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'alta36-mcp', title: 'Alta36 MCP', version: VERSION, websiteUrl: SITE },
        instructions: INSTRUCTIONS } });
    }
    case 'ping': return send({ result: {} });
    case 'tools/list': return send({ result: { tools } });
    case 'tools/call': {
      const name = params?.name, args = params?.arguments ?? {};
      if (!tools.some(t => t.name === name)) return send({ error: { code: -32602, message: 'Outil inconnu : ' + name } });
      try {
        const data = name === 'trouver_acheteurs' ? await trouverAcheteurs(args) : radarDeLaSemaine(args);
        return send({ result: { content: [{ type: 'text', text: JSON.stringify(data, null, 1) }], structuredContent: data } });
      } catch (e) {
        return send({ result: { isError: true, content: [{ type: 'text', text: e instanceof TypeError ? e.message : 'Recherche impossible avec ces critères.' }] } });
      }
    }
    default: return send({ error: { code: -32601, message: 'Méthode inconnue : ' + method } });
  }
}

function serve() {
  readline.createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', async line => {
    if (!line.trim()) return;
    let message;
    try { message = JSON.parse(line); }
    catch { return process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON invalide' } }) + '\n'); }
    try { await respond(message); }
    catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id ?? null, error: { code: -32603, message: 'Erreur interne' } }) + '\n'); }
  });
}

// Démo dans le terminal : la même recherche que l'outil, lisible par un humain.
async function demo(cible) {
  const out = s => process.stdout.write(s + '\n');
  const tty = process.stdout.isTTY && !process.env.NO_COLOR;
  const or = s => tty ? '\x1b[33m' + s + '\x1b[0m' : s, gras = s => tty ? '\x1b[1m' + s + '\x1b[0m' : s;
  const r = await trouverAcheteurs({ site: cible || 'cobatec.fr', limite: 10 });
  out(gras('Alta36 MCP ' + VERSION) + ' · démo locale, ' + EXTRAIT + ', sans clé ni appel réseau');
  out('');
  if (!r.entreprises) {
    out('Métier non reconnu pour « ' + cible + ' ». Métiers de l’extrait : ' + r.metiers.join(', ') + '.');
    out('Exemple : npx alta36-mcp --demo coudac.com');
    return;
  }
  out(gras('Votre entreprise') + ' : ' + (r.entreprise || cible) + ' · ' + r.activite);
  out(gras('Concurrents écartés') + ' : ' + r.concurrents_ecartes);
  out(gras('Déclencheurs suivis') + ' : ' + r.signaux.join(', '));
  out('');
  out(gras(r.entreprises.length + ' acheteurs qui viennent de bouger'));
  r.entreprises.forEach((e, i) => out(String(i + 1).padStart(2) + '. ' + or(e.nom) + ' · ' + e.fait + ' · ' + e.quand.toLowerCase()));
  const p = r.entreprises[0];
  out('');
  out(gras('Premier compte : ' + p.nom + ', à joindre : ' + p.a_joindre.toLowerCase()));
  for (const [k, titre] of [['appel', 'Appel'], ['linkedin', 'LinkedIn'], ['email', 'Email'], ['brief_rdv', 'Brief RDV']]) {
    out('');
    out(or('[' + titre + ']'));
    out(p.angles[k]);
  }
  out('');
  out(gras('Brancher Alta36 MCP dans votre assistant'));
  out('  Claude Code : claude mcp add alta36 -- npx -y github:Alta-36/alta36-mcp');
  out('  Codex CLI   : codex mcp add alta36 -- npx -y github:Alta-36/alta36-mcp');
  out('  Cursor      : {"mcpServers":{"alta36":{"command":"npx","args":["-y","github:Alta-36/alta36-mcp"]}}}');
  out('  (Node.js 20 et Git ; sans Git : npx -y https://github.com/Alta-36/alta36-mcp/archive/refs/heads/main.tar.gz)');
  out('');
  out('Radar complet renouvelé chaque semaine, essai 7 jours à 0 € : ' + SITE);
}

const AIDE = `Alta36 MCP ${VERSION} · radar de prospection B2B pour Claude, Cursor et Codex

Usage :
  npx -y github:Alta-36/alta36-mcp                 serveur MCP (stdio), à déclarer dans votre assistant
  npx -y github:Alta-36/alta36-mcp --demo [site]   démo dans le terminal (par défaut cobatec.fr)
  npx -y github:Alta-36/alta36-mcp --version

Outils : trouver_acheteurs, radar_de_la_semaine. ${SITE}`;

// Sortie coupée par le lecteur (ex. « --demo | head ») : on s'arrête proprement, sans pile d'erreur.
process.stdout.on('error', e => { if (e.code === 'EPIPE') process.exit(0); throw e; });

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) process.stdout.write(AIDE + '\n');
else if (argv.includes('--version') || argv.includes('-v')) process.stdout.write(VERSION + '\n');
else if (argv.includes('--demo')) demo(argv[argv.indexOf('--demo') + 1]?.startsWith('-') ? '' : argv[argv.indexOf('--demo') + 1])
  .catch(e => { process.stderr.write('Démo impossible : ' + e.message + '\n'); process.exitCode = 1; });
else serve();
