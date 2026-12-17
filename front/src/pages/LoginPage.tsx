import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Alert, Button, Checkbox, Form, Input } from "antd";
import {
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { getErrorMessage } from "@/api/client";
import type { LoginCredentials } from "@/api/types";
import { pageTitle } from "@/app/brand";
import { paths } from "@/app/paths";
import { useAuth } from "@/auth/useAuth";
import { Brand } from "@/components/layout/Brand";
import { isApiMocked } from "@/utils/env";

/** The location <RequireAuth> stored in the history state, if valid. */
function readFrom(state: unknown) {
  if (typeof state !== "object" || state === null || !("from" in state))
    return null;
  const from: unknown = state.from;
  if (typeof from !== "object" || from === null) return null;
  const { pathname, search = "", hash = "" } = from as Record<string, unknown>;
  const isText = (value: unknown): value is string => typeof value === "string";
  // Only same-origin paths: "//host" would leave the app.
  if (
    !isText(pathname) ||
    !pathname.startsWith("/") ||
    pathname.startsWith("//")
  )
    return null;
  if (!isText(search) || !isText(hash)) return null;
  return { pathname, search, hash };
}

/** Where to go after signing in: the page that sent us here, if any. */
function useRedirectTarget() {
  const from = readFrom(useLocation().state);
  return from && from.pathname !== paths.login
    ? `${from.pathname}${from.search}${from.hash}`
    : paths.overview;
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const target = useRedirectTarget();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={target} replace />;

  const onFinish = async (credentials: LoginCredentials) => {
    setError(undefined);
    setSubmitting(true);
    try {
      await login(credentials);
      await navigate(target, { replace: true });
    } catch (loginError) {
      setError(getErrorMessage(loginError));
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-bg px-4 py-8">
      <title>{pageTitle("Connexion")}</title>
      <div className="grid w-full max-w-105 gap-6">
        <div className="grid justify-items-center gap-2 text-center">
          <Brand variant="stacked" asLink={false} />
          <p className="text-text-muted">
            Détection d&apos;anomalies et supervision de la sécurité
          </p>
        </div>

        <section
          className="rounded-md border border-border bg-surface p-8"
          aria-labelledby="login-title"
        >
          <h1 id="login-title" className="text-20 font-semibold">
            Connexion
          </h1>
          <p className="mt-1 mb-6 text-text-muted">
            Accédez à votre console d&apos;analyse.
          </p>

          {error && (
            <Alert type="error" showIcon title={error} className="mb-4" />
          )}

          <Form<LoginCredentials>
            layout="vertical"
            requiredMark={false}
            onFinish={(credentials) => void onFinish(credentials)}
            // Off by default: SOC consoles often run on shared workstations.
            initialValues={{ remember: false }}
            disabled={submitting}
          >
            <Form.Item
              name="username"
              label="Identifiant"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: "Saisissez votre identifiant.",
                },
              ]}
            >
              <Input
                size="large"
                prefix={<UserOutlined aria-hidden="true" />}
                placeholder="prenom.nom"
                autoComplete="username"
              />
            </Form.Item>
            <Form.Item
              name="password"
              label="Mot de passe"
              rules={[
                { required: true, message: "Saisissez votre mot de passe." },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined aria-hidden="true" />}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </Form.Item>
            <Form.Item name="remember" valuePropName="checked" className="mb-5">
              <Checkbox>Rester connecté</Checkbox>
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={submitting}
            >
              Se connecter
            </Button>
          </Form>

          {isApiMocked && (
            <Alert
              type="info"
              showIcon
              className="mt-5"
              title="Mode démonstration"
              description="Données simulées : n'importe quel identifiant, avec un mot de passe de 8 caractères ou plus."
            />
          )}
        </section>

        <p className="flex items-center justify-center gap-2 text-12 text-text-subtle">
          <SafetyCertificateOutlined aria-hidden="true" /> Connexion chiffrée ·
          accès réservé aux analystes autorisés
        </p>
      </div>
    </main>
  );
}
