import { useState } from "react";
import { App, Button, Card, Col, Empty, Input, Row, Select } from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import {
  usePendingSourceToggles,
  useSources,
  useToggleSource,
} from "@/api/sources";
import type { SourceKind } from "@/api/types";
import { CountSegmented } from "@/components/common/CountSegmented";
import { PageHeader } from "@/components/common/PageHeader";
import { QueryState } from "@/components/feedback/QueryState";
import { AddSourceCard } from "@/components/sources/AddSourceCard";
import { AddSourceModal } from "@/components/sources/AddSourceModal";
import { SourceCard } from "@/components/sources/SourceCard";
import {
  type SourceStatusFilter,
  useSourceFilters,
} from "@/components/sources/useSourceFilters";
import {
  SOURCE_KINDS,
  sourceKindMeta,
  sourceStatusMeta,
} from "@/domain/sources";
import { useActionFeedback } from "@/hooks/useActionFeedback";

const STATUS_FILTERS: { value: SourceStatusFilter; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "connected", label: "Connectées" },
  { value: "error", label: "En erreur" },
  { value: "disabled", label: "Désactivées" },
];

export default function SourcesPage() {
  const notify = useActionFeedback();
  const sourcesQuery = useSources();
  const { data: sources, isPending } = sourcesQuery;
  const { mutateAsync: toggleSource } = useToggleSource();
  const pendingToggles = usePendingSourceToggles();
  const {
    status,
    setStatus,
    kind,
    setKind,
    search,
    setSearch,
    counts,
    visible,
  } = useSourceFilters(sources);
  const [adding, setAdding] = useState(false);

  const { modal } = App.useApp();
  const onToggle = (id: string, name: string, enabled: boolean) => {
    const toggle = () =>
      void notify(
        toggleSource({ id, enabled }),
        `Collecte ${enabled ? "activée" : "désactivée"} : ${name}.`,
      );
    if (enabled) {
      toggle();
      return;
    }
    // Turning collection off blinds detection on that source: ask first.
    modal.confirm({
      title: `Désactiver la collecte de « ${name} » ?`,
      content:
        "Ses événements ne seront plus collectés ni analysés jusqu'à sa réactivation.",
      okText: "Désactiver",
      okButtonProps: { danger: true },
      cancelText: "Annuler",
      // Closes at once: the switch shows the change while the backend confirms.
      onOk: toggle,
    });
  };

  return (
    <>
      <PageHeader
        title="Sources"
        meta={sources && `${counts.connected} connectées sur ${counts.all}`}
        actions={
          <>
            <Input
              allowClear
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              prefix={<SearchOutlined aria-hidden="true" />}
              placeholder="Filtrer les sources…"
              aria-label="Filtrer les sources par nom"
              className="w-60 max-sm:w-full"
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAdding(true)}
            >
              Ajouter une source
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <CountSegmented<SourceStatusFilter>
          value={status}
          onChange={setStatus}
          aria-label="Filtrer par état"
          options={STATUS_FILTERS.map((option) => ({
            ...option,
            color:
              option.value === "all"
                ? undefined
                : sourceStatusMeta[option.value].color,
            count: sources && counts[option.value],
          }))}
        />
        <Select<SourceKind>
          allowClear
          value={kind}
          onChange={setKind}
          placeholder="Tous les types"
          aria-label="Filtrer par type"
          className="min-w-45"
          options={SOURCE_KINDS.map((value) => ({
            value,
            label: sourceKindMeta[value].label,
          }))}
        />
      </div>

      <QueryState query={sourcesQuery}>
        <Row gutter={[16, 16]}>
          {isPending
            ? [0, 1, 2, 3].map((index) => (
                <Col key={index} xs={24} md={12} xl={8} xxl={6}>
                  <Card loading />
                </Col>
              ))
            : visible.map((source) => (
                <Col key={source.id} xs={24} md={12} xl={8} xxl={6}>
                  <SourceCard
                    source={source}
                    toggling={pendingToggles.includes(source.id)}
                    onToggle={(enabled) =>
                      onToggle(source.id, source.name, enabled)
                    }
                  />
                </Col>
              ))}
          {!isPending && visible.length === 0 && (
            <Col xs={24} md={12} xl={16} xxl={18}>
              <Card className="h-full">
                <Empty description="Aucune source ne correspond à ces filtres." />
              </Card>
            </Col>
          )}
          {!isPending && (
            <Col xs={24} md={12} xl={8} xxl={6}>
              <AddSourceCard onClick={() => setAdding(true)} />
            </Col>
          )}
        </Row>
      </QueryState>

      <AddSourceModal open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
