from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.order_schema import DashboardStats, OrderCreate, OrderResponse
from app.services import order_service

router = APIRouter(tags=["Orders"])


@router.post(
    "/orders",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create an order and reserve inventory",
    responses={
        400: {
            "description": "Insufficient inventory",
            "content": {
                "application/json": {
                    "example": {"detail": "Insufficient stock for product SKU ABC123"}
                }
            },
        }
    },
)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    return order_service.create_order(db, payload)


@router.get("/orders", response_model=list[OrderResponse], summary="List orders")
def list_orders(db: Session = Depends(get_db)):
    return order_service.list_orders(db)


@router.get("/orders/{order_id}", response_model=OrderResponse, summary="Get an order")
def get_order(order_id: int, db: Session = Depends(get_db)):
    return order_service.get_order(db, order_id)


@router.get("/dashboard/stats", response_model=DashboardStats, tags=["Dashboard"])
def dashboard_stats(db: Session = Depends(get_db)):
    return order_service.get_dashboard_stats(db)

