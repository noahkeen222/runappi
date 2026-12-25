from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlmodel import Session, SQLModel, select

from config import settings
from database.engine import engine
from models.tables import Reference
from routers.daily_metrics import router as daily_metrics_router

REFERENCE_ROWS = [
    ("survey", "energy", "Self-reported energy level", "category"),
    ("survey", "diet", "Self-reported diet quality", "category"),
    ("survey", "soreness", "Self-reported muscle soreness", "category"),
    ("survey", "sleep_quality", "Self-reported sleep quality", "category"),
    ("survey", "physical", "Self-reported physical readiness", "category"),
    ("survey", "mood", "Self-reported mood", "category"),
    ("survey", "illness", "Self-reported illness status", "category"),
    ("survey", "notes", "Free-form survey notes", "text"),
    ("physiological_biometrics", "weight", "Body weight", "lbs"),
    ("physiological_biometrics", "sleep", "Sleep duration", "minutes"),
    ("physiological_biometrics", "resting_heart_rate", "Resting heart rate", "bpm"),
    (
        "physiological_biometrics",
        "heart_rate_variabillity",
        "Heart rate variability",
        "ms",
    ),
    ("static_biometrics", "height", "Body height", "ft"),
    ("workout_biometrics", "resting_energy", "Resting energy burned", "kcal"),
    ("workout_biometrics", "active_energy", "Active energy burned", "kcal"),
    ("workout_biometrics", "vo2_max", "Estimated VO2 max", "ml/kg/min"),
    ("workout_biometrics", "steps", "Step count", "steps"),
    ("workout_biometrics", "running_power", "Running power", "watts"),
    ("batch_info", "timestamp", "When the daily snapshot was recorded", "datetime"),
]


def init_db() -> None:
    SQLModel.metadata.create_all(engine)

    with Session(engine) as session:
        existing = session.exec(select(Reference)).first()
        if existing is not None:
            return

        for table_name, column_name, description, unit in REFERENCE_ROWS:
            session.add(
                Reference(
                    table_name=table_name,
                    column_name=column_name,
                    description=description,
                    unit=unit,
                )
            )
        session.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Runappi API", lifespan=lifespan)
app.include_router(daily_metrics_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "database": settings.database_url.split("@")[-1]}
