import { App, Avatar, Dropdown, type MenuProps } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useAuth, useCurrentUser } from "@/auth/useAuth";
import { getInitials } from "@/utils/format";

export function UserMenu() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const { message } = App.useApp();

  const items: MenuProps["items"] = [
    {
      key: "identity",
      disabled: true,
      label: (
        <span className="flex flex-col leading-[1.35]">
          <span className="font-semibold text-text">{user.name}</span>
          <span className="text-12 text-text-muted">{user.role}</span>
        </span>
      ),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Se déconnecter",
      danger: true,
    },
  ];

  const onClick: MenuProps["onClick"] = ({ key }) => {
    if (key !== "logout") return;
    // Once signed out, <RequireAuth> redirects to the login page.
    void logout().then(({ closedOnServer }) => {
      if (!closedOnServer) {
        message.warning(
          "Déconnecté de cet écran, mais le serveur n'a pas confirmé la fin de la session. Sur un poste partagé, fermez le navigateur.",
          10,
        );
      }
    });
  };

  return (
    <Dropdown
      menu={{ items, onClick }}
      trigger={["click"]}
      placement="bottomRight"
    >
      <button
        type="button"
        className="inline-flex cursor-pointer rounded-full"
        aria-label={`Compte de ${user.name}`}
      >
        <Avatar className="border border-border-strong bg-surface-raised font-medium text-text">
          {getInitials(user.name)}
        </Avatar>
      </button>
    </Dropdown>
  );
}
