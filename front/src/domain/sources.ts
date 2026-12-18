import {
  ApiOutlined,
  CloudOutlined,
  ClusterOutlined,
  CodeOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  GlobalOutlined,
  KeyOutlined,
  MailOutlined,
  SafetyOutlined,
  SecurityScanOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import type { SourceKind, SourceStatus, SourceTransport } from "@/api/types";
import { statusColors } from "@/theme/tokens";
import { lookup } from "@/utils/lookup";

type IconComponent = typeof CloudOutlined;

export const sourceKindMeta: Record<
  SourceKind,
  { label: string; icon: IconComponent }
> = {
  firewall: { label: "Pare-feu", icon: SafetyOutlined },
  proxy: { label: "Proxy web", icon: GlobalOutlined },
  directory: { label: "Annuaire", icon: TeamOutlined },
  edr: { label: "EDR", icon: DesktopOutlined },
  linux: { label: "Serveurs Linux", icon: CodeOutlined },
  mail: { label: "Messagerie", icon: MailOutlined },
  vpn: { label: "VPN", icon: KeyOutlined },
  dns: { label: "DNS", icon: ClusterOutlined },
  cloud: { label: "Cloud", icon: CloudOutlined },
  database: { label: "Base de données", icon: DatabaseOutlined },
  waf: { label: "WAF", icon: SecurityScanOutlined },
};

export const SOURCE_KINDS = Object.keys(sourceKindMeta) as SourceKind[];

export function getSourceKindMeta(kind: string) {
  return lookup(sourceKindMeta, kind, (label) => ({
    label,
    icon: ApiOutlined,
  }));
}

/** Labels for the transport ids the API sends. */
export const sourceTransportMeta: Record<SourceTransport, { label: string }> = {
  syslog: { label: "Syslog" },
  api: { label: "API REST" },
  agent: { label: "Agent" },
  kafka: { label: "Kafka" },
  file: { label: "Fichiers journaux" },
};

export const SOURCE_TRANSPORTS = Object.keys(
  sourceTransportMeta,
) as SourceTransport[];

export function getSourceTransportLabel(transport: string) {
  return lookup(sourceTransportMeta, transport, (label) => ({ label })).label;
}

export const sourceStatusMeta: Record<
  SourceStatus,
  { label: string; color: string }
> = {
  connected: { label: "Connectée", color: statusColors.good },
  error: { label: "Erreur de connexion", color: statusColors.critical },
  disabled: { label: "Désactivée", color: statusColors.neutral },
};

export function getSourceStatusMeta(status: string) {
  return lookup(sourceStatusMeta, status, (label) => ({
    label,
    color: statusColors.neutral,
  }));
}
