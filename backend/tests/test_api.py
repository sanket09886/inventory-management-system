def create_product(client, sku="KEY-001", stock=10, price=49.99):
    return client.post(
        "/api/v1/products",
        json={"name": "Wireless Keyboard", "sku": sku, "price": price, "stock_quantity": stock},
    )


def create_customer(client, email="ada@example.com"):
    return client.post(
        "/api/v1/customers",
        json={"name": "Ada Lovelace", "email": email},
    )


def test_product_crud(client):
    created = create_product(client)
    assert created.status_code == 201
    product_id = created.json()["id"]

    assert client.get("/api/v1/products").json()[0]["sku"] == "KEY-001"
    assert client.get(f"/api/v1/products/{product_id}").status_code == 200

    updated = client.put(
        f"/api/v1/products/{product_id}",
        json={"name": "Mechanical Keyboard", "sku": "KEY-001", "price": 79.99, "stock_quantity": 8},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Mechanical Keyboard"
    assert client.delete(f"/api/v1/products/{product_id}").status_code == 204


def test_duplicate_sku_is_rejected(client):
    assert create_product(client).status_code == 201
    duplicate = create_product(client)
    assert duplicate.status_code == 409
    assert "already exists" in duplicate.json()["detail"]


def test_customer_crud_and_duplicate_email(client):
    created = create_customer(client)
    assert created.status_code == 201
    customer_id = created.json()["id"]

    assert client.get("/api/v1/customers").json()[0]["email"] == "ada@example.com"
    updated = client.put(
        f"/api/v1/customers/{customer_id}",
        json={"name": "Ada Byron", "email": "ada@example.com"},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Ada Byron"
    assert create_customer(client).status_code == 409
    assert client.delete(f"/api/v1/customers/{customer_id}").status_code == 204


def test_invalid_customer_email_is_rejected(client):
    response = create_customer(client, email="not-an-email")
    assert response.status_code == 422


def test_order_creation_reduces_inventory_and_calculates_total(client):
    product = create_product(client, stock=5, price=10.50).json()
    customer = create_customer(client).json()
    response = client.post(
        "/api/v1/orders",
        json={
            "customer_id": customer["id"],
            "items": [{"product_id": product["id"], "quantity": 2}],
        },
    )
    assert response.status_code == 201
    assert response.json()["total_amount"] == "21.00"
    assert response.json()["items"][0]["product"]["sku"] == "KEY-001"
    assert client.get(f"/api/v1/products/{product['id']}").json()["stock_quantity"] == 3


def test_order_rejects_insufficient_stock_without_mutation(client):
    product = create_product(client, stock=1).json()
    customer = create_customer(client).json()
    response = client.post(
        "/api/v1/orders",
        json={
            "customer_id": customer["id"],
            "items": [{"product_id": product["id"], "quantity": 2}],
        },
    )
    assert response.status_code == 400
    assert response.json() == {"detail": "Insufficient stock for product SKU KEY-001"}
    assert client.get(f"/api/v1/products/{product['id']}").json()["stock_quantity"] == 1


def test_dashboard_stats(client):
    create_product(client, stock=4, price=12.50)
    create_customer(client)
    response = client.get("/api/v1/dashboard/stats")
    assert response.status_code == 200
    assert response.json()["total_products"] == 1
    assert response.json()["total_customers"] == 1
    assert response.json()["inventory_value"] == "50.00"

