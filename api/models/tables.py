from datetime import datetime

from sqlmodel import Field, SQLModel


class Survey(SQLModel, table=True):
    __tablename__ = "survey"

    survey_id: int | None = Field(default=None, primary_key=True)
    energy: str | None = Field(default=None, max_length=8)
    diet: str | None = Field(default=None, max_length=8)
    soreness: str | None = Field(default=None, max_length=8)
    sleep_quality: str | None = Field(default=None, max_length=8)
    physical: str | None = Field(default=None, max_length=8)
    mood: str | None = Field(default=None, max_length=8)
    illness: str | None = Field(default=None, max_length=9)
    notes: str | None = Field(default=None)


class PhysiologicalBiometrics(SQLModel, table=True):
    __tablename__ = "physiological_biometrics"

    p_biometrics_id: int | None = Field(default=None, primary_key=True)
    weight: int | None = Field(default=None)
    sleep: int | None = Field(default=None)
    resting_heart_rate: int | None = Field(default=None)
    heart_rate_variabillity: int | None = Field(default=None)


class StaticBiometrics(SQLModel, table=True):
    __tablename__ = "static_biometrics"

    s_biometrics_id: int | None = Field(default=None, primary_key=True)
    height: float | None = Field(default=None)


class WorkoutBiometrics(SQLModel, table=True):
    __tablename__ = "workout_biometrics"

    w_biometrics_id: int | None = Field(default=None, primary_key=True)
    resting_energy: int | None = Field(default=None)
    active_energy: int | None = Field(default=None)
    vo2_max: float | None = Field(default=None)
    steps: int | None = Field(default=None)
    running_power: int | None = Field(default=None)


class BatchInfo(SQLModel, table=True):
    __tablename__ = "batch_info"

    batch_id: int | None = Field(default=None, primary_key=True)
    survey_id: int = Field(foreign_key="survey.survey_id")
    p_biometrics_id: int = Field(foreign_key="physiological_biometrics.p_biometrics_id")
    s_biometrics_id: int = Field(foreign_key="static_biometrics.s_biometrics_id")
    w_biometrics_id: int = Field(foreign_key="workout_biometrics.w_biometrics_id")
    timestamp: datetime = Field(index=True)


class Reference(SQLModel, table=True):
    __tablename__ = "reference"

    reference_id: int | None = Field(default=None, primary_key=True)
    table_name: str
    column_name: str
    description: str
    unit: str
