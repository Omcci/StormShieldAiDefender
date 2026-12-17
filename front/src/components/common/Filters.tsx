import type { ReactNode } from "react";
import { Button, Card } from "antd";
import { FilterOutlined } from "@ant-design/icons";
import { cx } from "@/utils/cx";

const labelClass = "text-12 font-medium text-text-muted";

/**
 * Layout of a filtered list: the filter panel on the left (on top on small
 * screens) and the results in a card without body padding, suited to tables.
 */
export function FilteredLayout({
  filters,
  children,
}: {
  filters: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-4 max-lg:grid-cols-[minmax(0,1fr)]">
      {filters}
      <Card className="min-w-0" classNames={{ body: "p-0" }}>
        {children}
      </Card>
    </div>
  );
}

/** The card holding a screen's filters, with its reset link. */
export function FilterPanel({
  onReset,
  children,
}: {
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <Card
      size="small"
      className="[&_.ant-select]:w-full"
      title={
        <span className="inline-flex items-center gap-2">
          <FilterOutlined aria-hidden="true" /> Filtres
        </span>
      }
      extra={
        <Button type="link" size="small" onClick={onReset}>
          Réinitialiser
        </Button>
      }
    >
      {children}
    </Card>
  );
}

/** A single labeled control (select, input…) in a filter panel. */
export function FilterField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-4.5 grid min-w-0 gap-1.5">
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

/** A group of checkboxes or radio buttons, with a legend. */
export function FilterFieldset({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="mb-4.5 grid min-w-0 gap-1.5">
      <legend className={cx(labelClass, "mb-1.5")}>{legend}</legend>
      {/* AntD lays out Checkbox.Group and Radio.Group inline; stack them. */}
      <div className="[&_:is(.ant-checkbox-group,.ant-radio-group)]:grid [&_:is(.ant-checkbox-group,.ant-radio-group)]:w-full [&_:is(.ant-checkbox-group,.ant-radio-group)]:gap-2">
        {children}
      </div>
    </fieldset>
  );
}
