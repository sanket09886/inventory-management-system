from collections import Counter
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.customer import Customer
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product
from app.schemas.order_schema import DashboardStats, InventorySnapshot, OrderCreate


def _order_query():
    return select(Order).options(
        joinedload(Order.customer),
        selectinload(Order.items).joinedload(OrderItem.product),
    )


def list_orders(db: Session) -> list[Order]:
    return list(db.scalars(_order_query().order_by(Order.created_at.desc())))


def get_order(db: Session, order_id: int) -> Order:
    order = db.scalar(_order_query().where(Order.id == order_id))
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


def create_order(db: Session, payload: OrderCreate) -> Order:
    customer = db.get(Customer, payload.customer_id)
    if customer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")

    quantities = Counter()
    for item in payload.items:
        quantities[item.product_id] += item.quantity

    try:
        products = list(
            db.scalars(
                select(Product)
                .where(Product.id.in_(quantities))
                .with_for_update()
            )
        )
        product_by_id = {product.id: product for product in products}

        for product_id, quantity in quantities.items():
            product = product_by_id.get(product_id)
            if product is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Product with ID {product_id} not found",
                )
            if product.stock_quantity < quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for product SKU {product.sku}",
                )

        order = Order(customer_id=customer.id, total_amount=Decimal("0"))
        total = Decimal("0")
        for product_id, quantity in quantities.items():
            product = product_by_id[product_id]
            line_total = product.price * quantity
            total += line_total
            product.stock_quantity -= quantity
            order.items.append(
                OrderItem(product_id=product.id, quantity=quantity, price=product.price)
            )

        order.total_amount = total
        db.add(order)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return get_order(db, order.id)


def get_dashboard_stats(db: Session) -> DashboardStats:
    products = list(db.scalars(select(Product).order_by(Product.stock_quantity.desc())))
    inventory = [
        InventorySnapshot(
            name=product.name,
            stock_quantity=product.stock_quantity,
            inventory_value=product.price * product.stock_quantity,
        )
        for product in products
    ]
    return DashboardStats(
        total_products=db.scalar(select(func.count(Product.id))) or 0,
        total_customers=db.scalar(select(func.count(Customer.id))) or 0,
        total_orders=db.scalar(select(func.count(Order.id))) or 0,
        inventory_value=sum((item.inventory_value for item in inventory), Decimal("0")),
        inventory=inventory,
    )

