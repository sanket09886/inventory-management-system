from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=150, examples=["Wireless Keyboard"])
    sku: str = Field(min_length=1, max_length=64, examples=["KEY-001"])
    price: Decimal = Field(gt=0, max_digits=12, decimal_places=2, examples=[49.99])
    stock_quantity: int = Field(ge=0, examples=[25])


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

