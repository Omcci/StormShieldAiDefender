import { App, Form, Input, Modal, Select } from "antd";
import { ApiError, getErrorMessage } from "@/api/client";
import { useCreateSource } from "@/api/sources";
import type { NewSource } from "@/api/types";
import {
  SOURCE_KINDS,
  SOURCE_TRANSPORTS,
  sourceTransportMeta,
  sourceKindMeta,
} from "@/domain/sources";

interface AddSourceModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddSourceModal({ open, onClose }: AddSourceModalProps) {
  const [form] = Form.useForm<NewSource>();
  const { message } = App.useApp();
  const createSource = useCreateSource();

  const onFinish = (values: NewSource) =>
    createSource.mutate(
      { ...values, name: values.name.trim() },
      {
        onSuccess: (source) => {
          message.success(`Source « ${source.name} » ajoutée.`);
          onClose();
        },
        onError: (error) => {
          // A duplicate name (409) is reported under the name field, any other
          // error in a toast.
          if (error instanceof ApiError && error.status === 409) {
            form.setFields([{ name: "name", errors: [error.message] }]);
          } else {
            message.error(getErrorMessage(error));
          }
        },
      },
    );

  return (
    <Modal
      open={open}
      title="Ajouter une source"
      okText="Ajouter"
      cancelText="Annuler"
      onOk={() => form.submit()}
      onCancel={onClose}
      confirmLoading={createSource.isPending}
      destroyOnHidden
    >
      <Form<NewSource>
        form={form}
        layout="vertical"
        requiredMark="optional"
        onFinish={onFinish}
        initialValues={{ transport: "syslog" }}
        preserve={false}
      >
        <Form.Item
          name="name"
          label="Nom"
          rules={[
            {
              required: true,
              whitespace: true,
              message: "Donnez un nom à la source.",
            },
            { max: 60, message: "60 caractères maximum." },
          ]}
        >
          <Input placeholder="Ex. : Pare-feu site de Lyon" autoComplete="off" />
        </Form.Item>
        <Form.Item
          name="kind"
          label="Type"
          rules={[{ required: true, message: "Choisissez un type." }]}
        >
          <Select
            placeholder="Choisir un type"
            options={SOURCE_KINDS.map((kind) => ({
              value: kind,
              label: sourceKindMeta[kind].label,
            }))}
          />
        </Form.Item>
        <Form.Item
          name="transport"
          label="Mode de collecte"
          rules={[
            { required: true, message: "Choisissez un mode de collecte." },
          ]}
        >
          <Select
            options={SOURCE_TRANSPORTS.map((transport) => ({
              value: transport,
              label: sourceTransportMeta[transport].label,
            }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
