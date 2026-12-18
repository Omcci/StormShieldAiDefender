import {
  CheckCircleFilled,
  ClusterOutlined,
  LoadingOutlined,
  QuestionCircleOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  WarningFilled,
} from "@ant-design/icons";
import type { ModelMetrics, ModelStatus } from "@/api/types";
import { lookup } from "@/utils/lookup";

interface ModelStatusMeta {
  label: string;
  tagColor: string;
  icon: typeof CheckCircleFilled;
}

const modelStatusMeta: Record<ModelStatus, ModelStatusMeta> = {
  production: {
    label: "En production",
    tagColor: "green",
    icon: CheckCircleFilled,
  },
  drift: { label: "Dérive détectée", tagColor: "orange", icon: WarningFilled },
  training: {
    label: "En entraînement",
    tagColor: "purple",
    icon: LoadingOutlined,
  },
};

export function getModelStatusMeta(status: string): ModelStatusMeta {
  return lookup(modelStatusMeta, status, (label) => ({
    label,
    tagColor: "default",
    icon: QuestionCircleOutlined,
  }));
}

/** Visual identity per known model id; unknown ids fall back to `defaultModelVisual`. */
const modelVisuals: Record<string, { icon: typeof ClusterOutlined }> = {
  "net-anomaly": { icon: ClusterOutlined },
  "threat-classifier": { icon: SafetyCertificateOutlined },
  ueba: { icon: TeamOutlined },
};

const defaultModelVisual = { icon: ClusterOutlined };

export function getModelVisual(modelId: string) {
  return lookup(modelVisuals, modelId, () => defaultModelVisual);
}

/** The scores every model reports, in display order. */
export const MODEL_METRICS: { key: keyof ModelMetrics; label: string }[] = [
  { key: "precision", label: "Précision" },
  { key: "recall", label: "Rappel" },
  { key: "f1", label: "F1" },
];
