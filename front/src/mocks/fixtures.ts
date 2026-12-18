/**
 * Static seeds for the mock API. Everything is fictitious: IPs come from the
 * documentation ranges (RFC 5737), domains from example.* (RFC 2606).
 */
import type {
  Analyst,
  LogLevel,
  ModelMetrics,
  SourceKind,
  SourceTransport,
} from "@/api/types";
import type { Random } from "./random";

export const ANALYSTS: Analyst[] = [
  { id: "cdubois", name: "Camille Dubois" },
  { id: "mlaurent", name: "Maxime Laurent" },
  { id: "snguyen", name: "Sarah Nguyen" },
  { id: "amartin", name: "Alex Martin" },
];

export interface SourceSeed {
  id: string;
  name: string;
  kind: SourceKind;
  transport: SourceTransport;
  /** Nominal throughput when healthy (events/s). */
  eventsPerSecond: number;
  status?: "error" | "disabled";
  statusDetail?: string;
}

export const SOURCE_SEEDS: SourceSeed[] = [
  {
    id: "fw-perim-01",
    name: "Pare-feu périmétrique",
    kind: "firewall",
    transport: "syslog",
    eventsPerSecond: 7420,
  },
  {
    id: "proxy-web",
    name: "Proxy web",
    kind: "proxy",
    transport: "syslog",
    eventsPerSecond: 6150,
  },
  {
    id: "ad-dc01",
    name: "Active Directory",
    kind: "directory",
    transport: "agent",
    eventsPerSecond: 2310,
  },
  {
    id: "edr-postes",
    name: "EDR postes de travail",
    kind: "edr",
    transport: "api",
    eventsPerSecond: 4870,
  },
  {
    id: "srv-linux",
    name: "Serveurs Linux",
    kind: "linux",
    transport: "syslog",
    eventsPerSecond: 1940,
  },
  {
    id: "mail-gw",
    name: "Messagerie",
    kind: "mail",
    transport: "api",
    eventsPerSecond: 420,
    status: "error",
    statusDetail: "Jeton d'API expiré (HTTP 401) depuis 12 min",
  },
  {
    id: "vpn-gw",
    name: "VPN",
    kind: "vpn",
    transport: "syslog",
    eventsPerSecond: 860,
  },
  {
    id: "dns-int",
    name: "DNS interne",
    kind: "dns",
    transport: "file",
    eventsPerSecond: 3390,
  },
  {
    id: "cloud-public",
    name: "Cloud public",
    kind: "cloud",
    transport: "api",
    eventsPerSecond: 980,
    status: "disabled",
  },
  {
    id: "db-prod",
    name: "Bases de données",
    kind: "database",
    transport: "agent",
    eventsPerSecond: 540,
  },
  {
    id: "waf-01",
    name: "Pare-feu applicatif (WAF)",
    kind: "waf",
    transport: "kafka",
    eventsPerSecond: 1160,
  },
];

export const ALERT_TYPES_BY_SOURCE: Record<string, string[]> = {
  "fw-perim-01": [
    "Brute force SSH",
    "Scan de ports horizontal",
    "Connexion vers une IP malveillante connue",
  ],
  "edr-postes": [
    "Exécution PowerShell encodée",
    "Processus non signé lancé depuis %TEMP%",
    "Tentative de lecture de la mémoire LSASS",
  ],
  "ad-dc01": [
    "Élévation de privilèges anormale",
    "Échecs d'authentification répétés",
    "Compte à privilèges créé hors horaires",
  ],
  "proxy-web": [
    "Connexion vers un domaine DGA",
    "Téléversement volumineux vers un service de partage",
  ],
  "vpn-gw": [
    "Connexion depuis un pays inhabituel",
    "Déplacement impossible détecté",
  ],
  "dns-int": ["Volume anormal de requêtes TXT", "Tunnel DNS suspecté"],
  "srv-linux": [
    "Modification de /etc/passwd",
    "Connexion root par mot de passe",
  ],
  "mail-gw": ["Pièce jointe avec macro", "Hameçonnage ciblé détecté"],
  "waf-01": ["Injection SQL bloquée", "Tentative de traversée de répertoire"],
  "db-prod": [
    "Export massif de données",
    "Requête hors horaires sur une table sensible",
  ],
};

/** Log message templates per source kind and level; {placeholders} are filled at random. */
export const LOG_TEMPLATES: Partial<
  Record<SourceKind, Record<LogLevel, string[]>>
> = {
  firewall: {
    critical: ["Signature IPS déclenchée : exploitation de VPN depuis {ext}"],
    error: [
      "DENY TCP {ext}:{port} → {int}:22 (règle 104)",
      "DENY UDP {ext}:{port} → {int}:500 (IKE invalide)",
    ],
    warning: ["Taux de connexions élevé depuis {ext} ({n}/s)"],
    info: [
      "ALLOW TCP {int}:{port} → {ext}:443",
      "NAT {int} → 192.0.2.10 pour la session {hex}",
    ],
    debug: ["Session {hex} expirée (inactivité 3600 s)"],
  },
  proxy: {
    critical: [
      "Téléchargement d'un exécutable signalé : https://{domain}/update.exe (user={user})",
    ],
    error: ["Certificat invalide pour {domain} (auto-signé)"],
    warning: ["Catégorie bloquée : partage de fichiers (user={user})"],
    info: [
      "GET https://{domain}/app.js 200 {ms} ms user={user}",
      "POST https://{domain}/api/v2/events 204 {ms} ms",
    ],
    debug: ["Cache HIT {domain}/static/logo.svg"],
  },
  directory: {
    critical: ["Ajout de {user} au groupe « Admins du domaine »"],
    error: ["Compte verrouillé : {user} après 5 tentatives"],
    warning: ["Échec d'authentification Kerberos pour svc-backup (0x18)"],
    info: [
      "Authentification Kerberos réussie pour {user}",
      "Ticket TGT renouvelé pour {user}",
    ],
    debug: ["Réplication AD terminée ({n} objets)"],
  },
  edr: {
    critical: ["powershell.exe -enc JABzAD0A… bloqué sur {host}"],
    error: ["Échec de mise à jour des signatures sur {host}"],
    warning: ["Processus non signé lancé depuis %TEMP% sur {host}"],
    info: ["Analyse planifiée terminée sur {host} (0 menace)"],
    debug: ["Heartbeat de l'agent {host}"],
  },
  linux: {
    critical: ["Connexion root par mot de passe depuis {ext}"],
    error: ["auditd : modification de /etc/passwd par uid=0"],
    warning: ["sudo : {user} — 3 tentatives de mot de passe incorrectes"],
    info: ["sshd[{pid}] : session ouverte pour l'utilisateur deploy"],
    debug: ["cron[{pid}] : exécution de /opt/scripts/rotate.sh"],
  },
  mail: {
    critical: ["Pièce jointe malveillante bloquée (macro VBA) pour {user}"],
    error: ["Échec d'appel API : jeton expiré (HTTP 401)"],
    warning: ["SPF softfail pour {domain}"],
    info: ["Message accepté de {domain} pour {user}"],
    debug: ["File d'attente : {n} messages"],
  },
  vpn: {
    critical: ["Connexion simultanée de {user} depuis deux pays"],
    error: ["Échec de négociation IKE avec {ext}"],
    warning: ["Connexion depuis un pays inhabituel pour {user}"],
    info: ["Tunnel établi pour {user} depuis {ext}"],
    debug: ["Rekey IPsec de la session {hex}"],
  },
  dns: {
    critical: ["Domaine DGA résolu : {dga}.example.net depuis {int}"],
    error: ["Réponse SERVFAIL pour {domain}"],
    warning: ["Volume élevé de requêtes TXT depuis {int}"],
    info: ["Requête A {domain} depuis {int}"],
    debug: ["Mise à jour de la zone interne.lan (série {n})"],
  },
  database: {
    critical: ["Export de 1,2 M lignes depuis la table clients par {user}"],
    error: ["Échec d'authentification pour sa depuis {int}"],
    warning: ["Requête lente ({ms} ms) sur la table commandes"],
    info: ["Connexion app_ro depuis {int}"],
    debug: ["Checkpoint terminé en {ms} ms"],
  },
  waf: {
    critical: ["Rafale d'attaques depuis {ext} : adresse bannie 1 h"],
    error: ["Règle 941100 (XSS) déclenchée sur /search"],
    warning: ["Requête filtrée : signature SQLi 942100 sur /api/login"],
    info: ["GET /api/health 200 {ms} ms"],
    debug: ["Règles rechargées ({n} signatures)"],
  },
};

const USERS = [
  "c.dubois",
  "m.laurent",
  "s.nguyen",
  "a.martin",
  "j.bernard",
  "l.petit",
];
const HOSTS = [
  "PC-COMPTA-07",
  "PC-RH-02",
  "PC-DIR-01",
  "SRV-APP-03",
  "PC-DEV-12",
];
const DOMAINS = [
  "cdn.example.com",
  "api.example.org",
  "files.example.net",
  "mail.example.com",
];
const EXTERNAL_PREFIXES = ["198.51.100", "203.0.113", "192.0.2"];

export function fillTemplate(template: string, r: Random): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    switch (key) {
      case "ext":
        return `${r.pick(EXTERNAL_PREFIXES)}.${r.int(2, 254)}`;
      case "int":
        return `10.0.${r.int(0, 12)}.${r.int(2, 254)}`;
      case "port":
        return String(r.int(1024, 65535));
      case "user":
        return r.pick(USERS);
      case "host":
        return r.pick(HOSTS);
      case "domain":
        return r.pick(DOMAINS);
      case "ms":
        return String(r.int(4, 900));
      case "pid":
        return String(r.int(300, 9999));
      case "n":
        return String(r.int(3, 480));
      case "hex":
        return r.int(0x10000000, 0xffffffff).toString(16);
      case "dga":
        return Array.from({ length: 12 }, () =>
          String.fromCharCode(r.int(97, 122)),
        ).join("");
      default:
        return key;
    }
  });
}

export interface ModelSeed {
  id: string;
  name: string;
  algorithm: string;
  version: string;
  status: "production" | "drift" | "training";
  metrics: ModelMetrics;
  lastTrainedDaysAgo: number;
  /** Earlier releases, oldest first (the current one is `version`). */
  releases: { daysAgo: number; version: string }[];
  training?: { epoch: number; totalEpochs: number };
}

export const MODEL_SEEDS: ModelSeed[] = [
  {
    id: "net-anomaly",
    name: "Détection d'anomalies réseau",
    algorithm: "Isolation Forest",
    version: "v3.2",
    status: "production",
    metrics: { precision: 0.94, recall: 0.89, f1: 0.91 },
    lastTrainedDaysAgo: 2,
    releases: [
      { daysAgo: 240, version: "v3.0" },
      { daysAgo: 75, version: "v3.1" },
      { daysAgo: 2, version: "v3.2" },
    ],
  },
  {
    id: "threat-classifier",
    name: "Classification des menaces",
    algorithm: "Gradient boosting",
    version: "v2.7",
    status: "drift",
    metrics: { precision: 0.81, recall: 0.72, f1: 0.76 },
    lastTrainedDaysAgo: 18,
    releases: [
      { daysAgo: 200, version: "v2.6" },
      { daysAgo: 18, version: "v2.7" },
    ],
  },
  {
    id: "ueba",
    name: "Analyse comportementale (UEBA)",
    algorithm: "Autoencodeur",
    version: "v1.4",
    status: "training",
    metrics: { precision: 0.88, recall: 0.91, f1: 0.89 },
    lastTrainedDaysAgo: 35,
    releases: [
      { daysAgo: 160, version: "v1.3" },
      { daysAgo: 35, version: "v1.4" },
    ],
    training: { epoch: 31, totalEpochs: 50 },
  },
];
