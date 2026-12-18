from __future__ import annotations

from app.core.database import execute, fetch_all, fetch_one


class ModelsRepository:
    @staticmethod
    def list_models():
        rows = fetch_all("SELECT * FROM ai_models ORDER BY created_at DESC")
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "version": row["version"],
                "algorithm": row["algorithm"],
                "status": str(row.get("status", "production")).lower(),
                "metrics": {
                    "precision": float(row.get("precision") or 0.0),
                    "recall": float(row.get("recall") or 0.0),
                    "f1": float(row.get("f1") or 0.0),
                },
                "driftThreshold": float(row.get("drift_threshold") or 0.0),
                "lastTrainedAt": row.get("last_trained_at"),
                "training": None,
            }
            for row in rows
        ]

    @staticmethod
    def get_model(model_id: str):
        row = fetch_one("SELECT * FROM ai_models WHERE id = %s LIMIT 1", (model_id,))
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "version": row["version"],
            "algorithm": row["algorithm"],
            "status": str(row.get("status", "production")).lower(),
            "metrics": {
                "precision": float(row.get("precision") or 0.0),
                "recall": float(row.get("recall") or 0.0),
                "f1": float(row.get("f1") or 0.0),
            },
            "driftThreshold": float(row.get("drift_threshold") or 0.0),
            "lastTrainedAt": row.get("last_trained_at"),
            "training": None,
        }

    @staticmethod
    def get_model_history(model_id: str, range_value: str):
        rows = fetch_all(
            "SELECT * FROM model_metrics WHERE model_id = %s ORDER BY recorded_at DESC LIMIT 30",
            (model_id,),
        )
        return {"modelId": model_id, "range": range_value, "points": rows, "releases": []}

    @staticmethod
    def create_model(payload: dict):
        row = execute(
            """
            INSERT INTO ai_models (
                name, version, algorithm, status, precision, recall, f1,
                drift_threshold, last_trained_at
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                payload.get("name"),
                payload.get("version") or "v1.0.0",
                payload.get("algorithm") or "XGBoost",
                (payload.get("status") or "PRODUCTION").upper(),
                payload.get("precision"),
                payload.get("recall"),
                payload.get("f1"),
                payload.get("driftThreshold"),
                payload.get("lastTrainedAt"),
            ),
        )
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "version": row["version"],
            "algorithm": row["algorithm"],
            "status": str(row.get("status", "production")).lower(),
            "metrics": {
                "precision": float(row.get("precision") or 0.0),
                "recall": float(row.get("recall") or 0.0),
                "f1": float(row.get("f1") or 0.0),
            },
            "driftThreshold": float(row.get("drift_threshold") or 0.0),
            "lastTrainedAt": row.get("last_trained_at"),
            "training": None,
        }

    @staticmethod
    def update_model(model_id: str, payload: dict):
        model = ModelsRepository.get_model(model_id)
        if model is None:
            return None

        fields = []
        values = []
        mapping = {
            "name": "name",
            "version": "version",
            "algorithm": "algorithm",
            "status": "status",
            "precision": "precision",
            "recall": "recall",
            "f1": "f1",
            "driftThreshold": "drift_threshold",
            "lastTrainedAt": "last_trained_at",
        }
        for key, value in payload.items():
            if value is None:
                continue
            if key in mapping:
                fields.append(f"{mapping[key]} = %s")
                values.append(str(value).upper() if key == "status" else value)
        if not fields:
            return model
        values.append(model_id)
        row = execute(
            f"UPDATE ai_models SET {', '.join(fields)} WHERE id = %s RETURNING *",
            tuple(values),
        )
        if row is None:
            return model
        return {
            "id": row["id"],
            "name": row["name"],
            "version": row["version"],
            "algorithm": row["algorithm"],
            "status": str(row.get("status", "production")).lower(),
            "metrics": {
                "precision": float(row.get("precision") or 0.0),
                "recall": float(row.get("recall") or 0.0),
                "f1": float(row.get("f1") or 0.0),
            },
            "driftThreshold": float(row.get("drift_threshold") or 0.0),
            "lastTrainedAt": row.get("last_trained_at"),
            "training": None,
        }

    @staticmethod
    def retrain_model(model_id: str):
        return {"id": model_id, "status": "training", "training": {"epoch": 0, "totalEpochs": 50}}

    @staticmethod
    def delete_model(model_id: str):
        existing = ModelsRepository.get_model(model_id)
        if existing is None:
            return False
        execute("DELETE FROM ai_models WHERE id = %s", (model_id,))
        return True
