import { useState } from "react";
import { Card, Col, Empty, Row } from "antd";
import { useModels, usePendingRetrains, useRetrainModel } from "@/api/models";
import type { AiModel } from "@/api/types";
import { PageHeader } from "@/components/common/PageHeader";
import { QueryState } from "@/components/feedback/QueryState";
import { ModelCard } from "@/components/models/ModelCard";
import { TrainingHistoryCard } from "@/components/models/TrainingHistoryCard";
import { useActionFeedback } from "@/hooks/useActionFeedback";
import { plural } from "@/utils/format";

const HISTORY_ID = "training-history";

export default function ModelsPage() {
  const notify = useActionFeedback();
  const modelsQuery = useModels();
  const { data: models, isPending } = modelsQuery;
  const { mutateAsync: retrain } = useRetrainModel();
  const pendingRetrains = usePendingRetrains();
  const [selectedId, setSelectedId] = useState<string>();
  const activeId = selectedId ?? models?.[0]?.id;
  const trainingCount =
    models?.filter((model) => model.status === "training").length ?? 0;

  const showHistory = (modelId: string) => {
    setSelectedId(modelId);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document.getElementById(HISTORY_ID)?.scrollIntoView?.({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  };

  const startRetraining = (model: AiModel) =>
    notify(retrain(model.id), `Réentraînement de « ${model.name} » lancé.`);

  return (
    <>
      <PageHeader
        title="Modèles IA"
        meta={
          models &&
          `${plural(models.length, "modèle")} · ${trainingCount} en entraînement`
        }
      />

      <QueryState query={modelsQuery}>
        {/* minmax(0, …): wide charts and tables must not stretch the page. */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <Row gutter={[16, 16]}>
            {isPending
              ? [0, 1, 2].map((index) => (
                  <Col key={index} xs={24} lg={12} xl={8}>
                    <Card loading />
                  </Col>
                ))
              : models?.map((model) => (
                  <Col key={model.id} xs={24} lg={12} xl={8}>
                    <ModelCard
                      model={model}
                      selected={model.id === activeId}
                      retraining={pendingRetrains.includes(model.id)}
                      onShowHistory={() => showHistory(model.id)}
                      onRetrain={() => void startRetraining(model)}
                    />
                  </Col>
                ))}
          </Row>

          {models?.length === 0 && (
            <Card>
              <Empty description="Aucun modèle d'IA n'est déployé pour le moment." />
            </Card>
          )}

          {models && models.length > 0 && (
            <TrainingHistoryCard
              id={HISTORY_ID}
              models={models}
              modelId={activeId}
              onModelChange={setSelectedId}
            />
          )}
        </div>
      </QueryState>
    </>
  );
}
