from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.customer_schema import CustomerResponse
from app.schemas.product_schema import ProductResponse


class OrderItemCreate(BaseModel):
    product_id: int = Field(gt=0, examples=[1])
    quantity: int = Field(gt=0, examples=[2])


class OrderCreate(BaseModel):
    customer_id: int = Field(gt=0, examples=[1])
    items: list[OrderItemCreate] = Field(
        min_length=1,
        examples=[[{"product_id": 1, "quantity": 2}]],
    )


class OrderItemResponse(BaseModel):
    id: int
    quantity: int
    price: Decimal
    product: ProductResponse

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    customer: CustomerResponse
    items: list[OrderItemResponse]
    total_amount: Decimal
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InventorySnapshot(BaseModel):
    name: str
    stock_quantity: int
    inventory_value: Decimal


class DashboardStats(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    inventory_value: Decimal
    inventory: list[InventorySnapshot]

