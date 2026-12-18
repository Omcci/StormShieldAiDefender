import { Button, Card, Popconfirm, Progress } from "antd";
import {
  LineChartOutlined,
  ReloadOutlined,
  WarningFilled,
} from "@ant-design/icons";
import type { AiModel } from "@/api/types";
import { IconBadge } from "@/components/common/IconBadge";
import { ModelStatusTag } from "@/components/common/ModelStatusTag";
import { getModelVisual, MODEL_METRICS } from "@/domain/models";
import { colors, statusColors } from "@/theme/tokens";
import { cx } from "@/utils/cx";
import { formatRelative, formatScore } from "@/utils/format";

interface ModelCardProps {
  model: AiModel;
  /** Model currently shown in the history chart. */
  selected: boolean;
  retraining: boolean;
  onShowHistory: () => void;
  onRetrain: () => void;
}

export function ModelCard({
  model,
  selected,
  retraining,
  onShowHistory,
  onRetrain,
}: ModelCardProps) {
  const { icon: Icon } = getModelVisual(model.id);
  const isTraining = model.status === "training";

  return (
    <Card
      className={cx(
        "h-full",
        selected
          ? "border-primary ring-1 ring-primary"
          : model.status === "drift" && "border-serious-border",
      )}
    >
      <div className="flex items-start gap-3">
        <IconBadge icon={<Icon />} size={36} />
        <div className="min-w-0 flex-1">
          <h2 className="text-14 leading-[1.35] font-semibold">{model.name}</h2>
          <p className="mt-0.5 text-12 text-text-muted">
            {model.version} · {model.algorithm}
          </p>
        </div>
        <ModelStatusTag status={model.status} />
      </div>

      <dl className="mt-5 grid gap-2.5">
        {MODEL_METRICS.map(({ key, label }) => {
          const value = model.metrics[key];
          const below = value < model.driftThreshold;
          return (
            <div
              key={label}
              className="grid grid-cols-[72px_1fr_40px] items-center gap-3"
            >
              <dt className="text-13 text-text-muted">{label}</dt>
              <dd aria-hidden="true">
                <Progress
                  className="m-0"
                  percent={Math.round(value * 100)}
                  showInfo={false}
                  size="small"
                  railColor={colors.surfaceOverlay}
                  strokeColor={below ? statusColors.serious : colors.primary}
                />
              </dd>
              <dd
                className={cx(
                  "text-right font-semibold tabular-nums",
                  below && "inline-flex items-center gap-1 text-serious-text",
                )}
              >
                {below && <WarningFilled aria-hidden="true" />}
                {formatScore(value)}
                {below && <span className="sr-only"> (sous le seuil)</span>}
              </dd>
            </div>
          );
        })}
      </dl>

      {model.status === "drift" && (
        <p className="mt-3.5 flex gap-2 text-12 text-serious-text">
          <WarningFilled aria-hidden="true" /> Scores sous le seuil de{" "}
          {formatScore(model.driftThreshold)} : réentraînement recommandé.
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-4">
        {isTraining && model.training ? (
          <div className="grid min-w-30">
            <span className="text-12 text-text-muted">
              Époque {model.training.epoch}/{model.training.totalEpochs}
            </span>
            <Progress
              percent={
                model.training.totalEpochs > 0
                  ? Math.round(
                      (model.training.epoch / model.training.totalEpochs) * 100,
                    )
                  : 0
              }
              size="small"
              railColor={colors.surfaceOverlay}
            />
          </div>
        ) : (
          <div className="grid min-w-30">
            <span className="text-12 text-text-muted">
              Dernier entraînement
            </span>
            <span className="font-semibold">
              {model.lastTrainedAt
                ? formatRelative(model.lastTrainedAt)
                : "Jamais"}
            </span>
          </div>
        )}
        <div className="flex gap-2">
          <Button
            icon={<LineChartOutlined />}
            onClick={onShowHistory}
            // Not a toggle: aria-current marks the model in the history card.
            aria-current={selected ? "true" : undefined}
          >
            Historique
          </Button>
          <Popconfirm
            title="Réentraîner ce modèle ?"
            description="La version actuelle reste en service pendant l'entraînement."
            okText="Lancer"
            cancelText="Annuler"
            onConfirm={onRetrain}
            disabled={isTraining}
          >
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              disabled={isTraining}
              loading={retraining}
            >
              Réentraîner
            </Button>
          </Popconfirm>
        </div>
      </div>
    </Card>
  );
}
