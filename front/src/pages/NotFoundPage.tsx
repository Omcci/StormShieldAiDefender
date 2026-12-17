import { useNavigate } from "react-router";
import { Button, Result } from "antd";
import { pageTitle } from "@/app/brand";
import { paths } from "@/app/paths";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <>
      <title>{pageTitle("Page introuvable")}</title>
      {/* The error code instead of AntD's stock illustration. */}
      <Result
        icon={
          <span className="font-mono text-28 font-medium text-text-muted">
            404
          </span>
        }
        // The h1 of the page this screen replaces.
        title={<h1>Page introuvable</h1>}
        subTitle="Cette adresse ne correspond à aucun écran de la console."
        extra={
          <Button type="primary" onClick={() => void navigate(paths.overview)}>
            Retour à la vue d&apos;ensemble
          </Button>
        }
      />
    </>
  );
}
