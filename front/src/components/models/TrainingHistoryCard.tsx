import { useState } from "react";
import { Card, Segmented, Select, Skeleton, Table } from "antd";
import { useModelHistory } from "@/api/models";
import type { AiModel, HistoryRange, TrainingPoint } from "@/api/types";
import {
  ChartViewToggle,
  type ChartView,
} from "@/components/charts/ChartViewToggle";
import { CardTitle } from "@/components/common/CardTitle";
import { QueryState } from "@/components/feedback/QueryState";
import { MODEL_METRICS } from "@/domain/models";
import dayjs from "@/utils/dayjs";
import { formatScore } from "@/utils/format";
import { TrainingHistoryChart } from "./TrainingHistoryChart";

const RANGES: { value: HistoryRange; label: string }[] = [
  { value: "30d", label: "30 j" },
  { value: "90d", label: "90 j" },
  { value: "1y", label: "1 an" },
];

const TABLE_COLUMNS = [
  {
    title: "Date",
    dataIndex: "date",
    render: (date: string) => dayjs(date).format("D MMMM YYYY"),
  },
  ...MODEL_METRICS.map(({ key, label }) => ({
    title: label,
    dataIndex: key,
    align: "right" as const,
    render: formatScore,
  })),
];

interface TrainingHistoryCardProps {
  id?: string;
  models: AiModel[];
  modelId: string | undefined;
  onModelChange: (modelId: string) => void;
}

export function TrainingHistoryCard({
  id,
  models,
  modelId,
  onModelChange,
}: TrainingHistoryCardProps) {
  const [range, setRange] = useState<HistoryRange>("90d");
  const [view, setView] = useState<ChartView>("chart");
  const historyQuery = useModelHistory(modelId, range);
  const { data, isPlaceholderData } = historyQuery;
  // While another model or range loads, the previous series stay on screen,
  // dimmed. The name, threshold and axis must describe those series, not the
  // new selection.
  const shownModel = models.find(
    (candidate) => candidate.id === (data?.modelId ?? modelId),
  );

  return (
    <Card
      id={id}
      title={<CardTitle>Historique d&apos;entraînement</CardTitle>}
      extra={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Select
            value={modelId}
            onChange={onModelChange}
            aria-label="Modèle"
            className="w-60 max-w-full"
            popupMatchSelectWidth={false}
            options={models.map((candidate) => ({
              value: candidate.id,
              label: candidate.name,
            }))}
          />
          <Segmented<HistoryRange>
            value={range}
            onChange={setRange}
            options={RANGES}
            aria-label="Période"
          />
          <ChartViewToggle value={view} onChange={setView} />
        </div>
      }
    >
      <QueryState query={historyQuery}>
        {/* In QueryState, no data means the first load is running. */}
        {!data ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : view === "table" ? (
          <div data-stale={isPlaceholderData} aria-busy={isPlaceholderData}>
            <Table<TrainingPoint>
              size="small"
              rowKey="date"
              dataSource={[...data.points].reverse()}
              columns={TABLE_COLUMNS}
              pagination={{
                pageSize: 10,
                size: "small",
                showSizeChanger: false,
              }}
            />
          </div>
        ) : (
          <TrainingHistoryChart
            points={data.points}
            releases={data.releases}
            model={shownModel}
            range={data.range}
            stale={isPlaceholderData}
          />
        )}
      </QueryState>
    </Card>
  );
}
