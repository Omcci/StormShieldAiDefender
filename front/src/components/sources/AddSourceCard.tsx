import { PlusOutlined } from "@ant-design/icons";

/** Dashed tile at the end of the grid; opens the "new source" dialog. */
export function AddSourceCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="flex size-full min-h-47.5 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border-strong p-6 text-text-muted transition-colors duration-150 hover:border-primary hover:text-text"
      onClick={onClick}
    >
      <span className="inline-flex items-center gap-2 font-medium text-text">
        <PlusOutlined aria-hidden="true" />
        Ajouter une source
      </span>
      <span className="text-12">Syslog, API REST, agent, Kafka…</span>
    </button>
  );
}
