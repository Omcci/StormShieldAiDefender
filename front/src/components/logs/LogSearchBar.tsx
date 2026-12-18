import { useState, type FormEvent } from "react";
import { Button, Input, Popover } from "antd";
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
      <Popover
        title="Syntaxe de recherche"
        content={SYNTAX_HELP}
        trigger="click"
        placement="bottomRight"
      >
        <Button
          size="large"
          icon={<QuestionCircleOutlined />}
          aria-label="Aide sur la syntaxe de recherche"
        />
      </Popover>
    </form>
  );
}
