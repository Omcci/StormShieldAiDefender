import { useRouteError } from "react-router";
import { Button, Result } from "antd";

/**
 * Rendered by the router when a screen crashes. Unknown URLs never get here:
 * the "*" route shows NotFoundPage.
 */
export function RouteErrorBoundary() {
  const error = useRouteError();

  if (import.meta.env.DEV) console.error(error);

  return (
    <Result
      // An icon rather than AntD's stock illustration.
      status="error"
      // The h1 of the screen it replaces.
      title={<h1>Une erreur est survenue</h1>}
      subTitle="L'écran n'a pas pu s'afficher. Rechargez la page ; si le problème persiste, contactez l'équipe plateforme."
      extra={
        // A full reload resets any broken state.
        <Button type="primary" href="/">
          Retour à la vue d'ensemble
        </Button>
      }
    />
  );
}
