from pydantic import BaseModel, ConfigDict, Field, field_validator

from utils.timestamps import parse_timestamp


class SurveyInput(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    energy: str | None = None
    diet: str | None = None
    soreness: str | None = None
    sleep_quality: str | None = Field(default=None, alias="sleep-quality")
    physical: str | None = None
    mood: str | None = None
    illness: str | None = None
    notes: str | None = None


class DailyMetricsInput(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    steps: int | None = None
    resting_energy: int | None = Field(default=None, alias="resting-energy")
    timestamp: str
    heart_rate_variability: int | None = Field(default=None, alias="heart-rate-variability")
    vo2_max: float | None = Field(default=None, alias="vo2-max")
    weight: int | None = None
    active_energy: int | None = Field(default=None, alias="active-energy")
    resting_heart_rate: int | None = Field(default=None, alias="resting-heart-rate")
    height: float | None = None
    survey: SurveyInput | None = None
    running_power: int | None = Field(default=None, alias="running-power")
    sleep: int | None = None

    @field_validator("timestamp")
    @classmethod
    def validate_timestamp(cls, value: str) -> str:
        parse_timestamp(value)
        return value


class DailyMetricsEnvelope(BaseModel):
    data: DailyMetricsInput


class SurveyResponse(BaseModel):
    energy: str | None = None
    diet: str | None = None
    soreness: str | None = None
    sleep_quality: str | None = None
    physical: str | None = None
    mood: str | None = None
    illness: str | None = None
    notes: str | None = None


class PhysiologicalBiometricsResponse(BaseModel):
    weight: int | None = None
    sleep: int | None = None
    resting_heart_rate: int | None = None
    heart_rate_variabillity: int | None = None


class StaticBiometricsResponse(BaseModel):
    height: float | None = None


class WorkoutBiometricsResponse(BaseModel):
    resting_energy: int | None = None
    active_energy: int | None = None
    vo2_max: float | None = None
    steps: int | None = None
    running_power: int | None = None


class DailyMetricsResponse(BaseModel):
    batch_id: int
    timestamp: str
    survey: SurveyResponse
    physiological_biometrics: PhysiologicalBiometricsResponse
    static_biometrics: StaticBiometricsResponse
    workout_biometrics: WorkoutBiometricsResponse
