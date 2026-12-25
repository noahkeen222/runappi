from datetime import datetime, timedelta

from fastapi import HTTPException, status
from sqlmodel import Session, select

from models.tables import (
    BatchInfo,
    PhysiologicalBiometrics,
    StaticBiometrics,
    Survey,
    WorkoutBiometrics,
)
from schemas.daily_metrics import (
    DailyMetricsInput,
    DailyMetricsResponse,
    PhysiologicalBiometricsResponse,
    StaticBiometricsResponse,
    SurveyResponse,
    WorkoutBiometricsResponse,
)
from utils.timestamps import parse_timestamp, to_iso8601
from utils.values import null_if_zero


def _day_bounds(timestamp: datetime) -> tuple[datetime, datetime]:
    day_start = timestamp.replace(hour=0, minute=0, second=0, microsecond=0)
    return day_start, day_start + timedelta(days=1)


def _get_batch_or_404(session: Session, batch_id: int) -> BatchInfo:
    batch = session.get(BatchInfo, batch_id)
    if batch is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Daily metric batch {batch_id} not found",
        )
    return batch


def _build_survey(payload: DailyMetricsInput) -> Survey:
    if payload.survey is None:
        return Survey()

    return Survey(
        energy=payload.survey.energy,
        diet=payload.survey.diet,
        soreness=payload.survey.soreness,
        sleep_quality=payload.survey.sleep_quality,
        physical=payload.survey.physical,
        mood=payload.survey.mood,
        illness=payload.survey.illness,
        notes=payload.survey.notes,
    )


def _build_physiological(payload: DailyMetricsInput) -> PhysiologicalBiometrics:
    return PhysiologicalBiometrics(
        weight=null_if_zero(payload.weight),
        sleep=null_if_zero(payload.sleep),
        resting_heart_rate=null_if_zero(payload.resting_heart_rate),
        heart_rate_variabillity=null_if_zero(payload.heart_rate_variability),
    )


def _build_static(payload: DailyMetricsInput) -> StaticBiometrics:
    return StaticBiometrics(height=null_if_zero(payload.height))


def _build_workout(payload: DailyMetricsInput) -> WorkoutBiometrics:
    return WorkoutBiometrics(
        resting_energy=null_if_zero(payload.resting_energy),
        active_energy=null_if_zero(payload.active_energy),
        vo2_max=null_if_zero(payload.vo2_max),
        steps=null_if_zero(payload.steps),
        running_power=null_if_zero(payload.running_power),
    )


def _apply_survey(survey: Survey, payload: DailyMetricsInput) -> None:
    if payload.survey is None:
        return

    survey.energy = payload.survey.energy
    survey.diet = payload.survey.diet
    survey.soreness = payload.survey.soreness
    survey.sleep_quality = payload.survey.sleep_quality
    survey.physical = payload.survey.physical
    survey.mood = payload.survey.mood
    survey.illness = payload.survey.illness
    survey.notes = payload.survey.notes


def _apply_physiological(
    physiological: PhysiologicalBiometrics, payload: DailyMetricsInput
) -> None:
    physiological.weight = null_if_zero(payload.weight)
    physiological.sleep = null_if_zero(payload.sleep)
    physiological.resting_heart_rate = null_if_zero(payload.resting_heart_rate)
    physiological.heart_rate_variabillity = null_if_zero(payload.heart_rate_variability)


def _apply_static(static: StaticBiometrics, payload: DailyMetricsInput) -> None:
    static.height = null_if_zero(payload.height)


def _apply_workout(workout: WorkoutBiometrics, payload: DailyMetricsInput) -> None:
    workout.resting_energy = null_if_zero(payload.resting_energy)
    workout.active_energy = null_if_zero(payload.active_energy)
    workout.vo2_max = null_if_zero(payload.vo2_max)
    workout.steps = null_if_zero(payload.steps)
    workout.running_power = null_if_zero(payload.running_power)


def _to_response(
    batch: BatchInfo,
    survey: Survey,
    physiological: PhysiologicalBiometrics,
    static: StaticBiometrics,
    workout: WorkoutBiometrics,
) -> DailyMetricsResponse:
    return DailyMetricsResponse(
        batch_id=batch.batch_id,
        timestamp=to_iso8601(batch.timestamp),
        survey=SurveyResponse.model_validate(survey, from_attributes=True),
        physiological_biometrics=PhysiologicalBiometricsResponse.model_validate(
            physiological, from_attributes=True
        ),
        static_biometrics=StaticBiometricsResponse.model_validate(
            static, from_attributes=True
        ),
        workout_biometrics=WorkoutBiometricsResponse.model_validate(
            workout, from_attributes=True
        ),
    )


def _load_related(
    session: Session, batch: BatchInfo
) -> tuple[Survey, PhysiologicalBiometrics, StaticBiometrics, WorkoutBiometrics]:
    survey = session.get(Survey, batch.survey_id)
    physiological = session.get(PhysiologicalBiometrics, batch.p_biometrics_id)
    static = session.get(StaticBiometrics, batch.s_biometrics_id)
    workout = session.get(WorkoutBiometrics, batch.w_biometrics_id)

    if not all([survey, physiological, static, workout]):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Batch {batch.batch_id} has missing related records",
        )

    return survey, physiological, static, workout


def _ensure_unique_day(
    session: Session, timestamp: datetime, exclude_batch_id: int | None = None
) -> None:
    day_start, day_end = _day_bounds(timestamp)
    statement = select(BatchInfo).where(
        BatchInfo.timestamp >= day_start,
        BatchInfo.timestamp < day_end,
    )
    if exclude_batch_id is not None:
        statement = statement.where(BatchInfo.batch_id != exclude_batch_id)

    existing = session.exec(statement).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"A daily metric already exists for {day_start.date().isoformat()} "
                f"(batch_id={existing.batch_id})"
            ),
        )


def create_daily_metric(
    session: Session, payload: DailyMetricsInput
) -> DailyMetricsResponse:
    timestamp = parse_timestamp(payload.timestamp)
    _ensure_unique_day(session, timestamp)

    survey = _build_survey(payload)
    physiological = _build_physiological(payload)
    static = _build_static(payload)
    workout = _build_workout(payload)

    session.add(survey)
    session.add(physiological)
    session.add(static)
    session.add(workout)
    session.flush()

    batch = BatchInfo(
        survey_id=survey.survey_id,
        p_biometrics_id=physiological.p_biometrics_id,
        s_biometrics_id=static.s_biometrics_id,
        w_biometrics_id=workout.w_biometrics_id,
        timestamp=timestamp,
    )
    session.add(batch)
    session.commit()
    session.refresh(batch)

    return _to_response(batch, survey, physiological, static, workout)


def list_daily_metrics(session: Session) -> list[DailyMetricsResponse]:
    batches = session.exec(select(BatchInfo).order_by(BatchInfo.timestamp.desc())).all()
    responses: list[DailyMetricsResponse] = []

    for batch in batches:
        survey, physiological, static, workout = _load_related(session, batch)
        responses.append(_to_response(batch, survey, physiological, static, workout))

    return responses


def get_daily_metric(session: Session, batch_id: int) -> DailyMetricsResponse:
    batch = _get_batch_or_404(session, batch_id)
    survey, physiological, static, workout = _load_related(session, batch)
    return _to_response(batch, survey, physiological, static, workout)


def update_daily_metric(
    session: Session, batch_id: int, payload: DailyMetricsInput
) -> DailyMetricsResponse:
    batch = _get_batch_or_404(session, batch_id)
    timestamp = parse_timestamp(payload.timestamp)
    _ensure_unique_day(session, timestamp, exclude_batch_id=batch_id)

    survey, physiological, static, workout = _load_related(session, batch)

    _apply_survey(survey, payload)
    _apply_physiological(physiological, payload)
    _apply_static(static, payload)
    _apply_workout(workout, payload)
    batch.timestamp = timestamp

    session.add(survey)
    session.add(physiological)
    session.add(static)
    session.add(workout)
    session.add(batch)
    session.commit()
    session.refresh(batch)

    return _to_response(batch, survey, physiological, static, workout)


def delete_daily_metric(session: Session, batch_id: int) -> None:
    batch = _get_batch_or_404(session, batch_id)
    survey_id = batch.survey_id
    p_biometrics_id = batch.p_biometrics_id
    s_biometrics_id = batch.s_biometrics_id
    w_biometrics_id = batch.w_biometrics_id

    session.delete(batch)
    session.flush()

    for record_id, model in (
        (survey_id, Survey),
        (p_biometrics_id, PhysiologicalBiometrics),
        (s_biometrics_id, StaticBiometrics),
        (w_biometrics_id, WorkoutBiometrics),
    ):
        record = session.get(model, record_id)
        if record is not None:
            session.delete(record)

    session.commit()
