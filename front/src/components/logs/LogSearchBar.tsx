import { useId, useState, type FormEvent } from "react";
import { Button, Input } from "antd";
import { QuestionCircleOutlined, SearchOutlined } from "@ant-design/icons";

interface LogSearchBarProps {
  /**
   * Current search, from the URL. Remount with `key={value}` to sync the input
   * with it.
   */
  value: string;
  onSearch: (q: string) => void;
}

const SYNTAX_HELP = (
  <dl className="grid max-w-105 grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-13 [&_dd]:text-text-muted [&_dt]:font-mono [&_dt]:text-12 [&_dt]:text-primary-light">
    <dt>kerberos 10.0.4.12</dt>
    <dd>Tous les termes doivent apparaître (ET implicite).</dd>
    <dt>&quot;compte verrouillé&quot;</dt>
    <dd>Expression exacte.</dd>
    <dt>source:ad-dc01</dt>
    <dd>Filtre sur l&apos;identifiant de la source.</dd>
    <dt>niveau:erreur</dt>
    <dd>critique, erreur, avert., info ou debug.</dd>
  </dl>
);

export function LogSearchBar({ value, onSearch }: LogSearchBarProps) {
  const [draft, setDraft] = useState(value);
  const [helpOpen, setHelpOpen] = useState(false);
  const helpId = useId();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(draft.trim());
  };

  return (
    <form
      role="search"
      aria-label="Filtrer les logs"
      className="mb-4 flex flex-wrap gap-2"
      onSubmit={onSubmit}
    >
      <Input
        size="large"
        allowClear
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        prefix={<SearchOutlined aria-hidden="true" />}
        placeholder="Ex. : kerberos source:ad-dc01 niveau:erreur"
        aria-label="Requête de recherche des logs"
        className="grow basis-65 font-mono"
        classNames={{ input: "font-mono text-14" }}
      />
      <Button type="primary" size="large" htmlType="submit">
        Rechercher
      </Button>
      {/* A disclosure rather than a popover: the help opens in the page flow,
          so keyboard and screen reader users reach it right after the button. */}
      <Button
        size="large"
        icon={<QuestionCircleOutlined />}
        aria-label="Aide sur la syntaxe de recherche"
        aria-expanded={helpOpen}
        aria-controls={helpId}
        onClick={() => setHelpOpen((open) => !open)}
      />
      <div
        id={helpId}
        hidden={!helpOpen}
        className="basis-full rounded-md border border-border bg-surface p-4"
      >
        <p className="mb-2 font-semibold">Syntaxe de recherche</p>
        {SYNTAX_HELP}
      </div>
    </form>
  );
}
