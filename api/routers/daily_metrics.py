from fastapi import APIRouter, Response, status

from database.session import SessionDep
from schemas.daily_metrics import DailyMetricsEnvelope, DailyMetricsResponse
from services import daily_metrics as daily_metrics_service

router = APIRouter(prefix="/api/daily-metrics", tags=["daily-metrics"])


@router.post("", response_model=DailyMetricsResponse, status_code=status.HTTP_201_CREATED)
def create_daily_metric(
    payload: DailyMetricsEnvelope, session: SessionDep
) -> DailyMetricsResponse:
    return daily_metrics_service.create_daily_metric(session, payload.data)


@router.get("", response_model=list[DailyMetricsResponse])
def list_daily_metrics(session: SessionDep) -> list[DailyMetricsResponse]:
    return daily_metrics_service.list_daily_metrics(session)


@router.get("/{batch_id}", response_model=DailyMetricsResponse)
def get_daily_metric(batch_id: int, session: SessionDep) -> DailyMetricsResponse:
    return daily_metrics_service.get_daily_metric(session, batch_id)


@router.put("/{batch_id}", response_model=DailyMetricsResponse)
def update_daily_metric(
    batch_id: int, payload: DailyMetricsEnvelope, session: SessionDep
) -> DailyMetricsResponse:
    return daily_metrics_service.update_daily_metric(session, batch_id, payload.data)


@router.delete("/{batch_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_daily_metric(batch_id: int, session: SessionDep) -> Response:
    daily_metrics_service.delete_daily_metric(session, batch_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
