from starlette.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_calculate_addition():
    response = client.post("/api/calculate", json={"a": 3, "op": "+", "b": 4})
    assert response.status_code == 200
    assert response.json() == {"result": 7.0}

def test_calculate_subtraction():
    response = client.post("/api/calculate", json={"a": 10, "op": "-", "b": 3})
    assert response.status_code == 200
    assert response.json() == {"result": 7.0}

def test_calculate_multiplication():
    response = client.post("/api/calculate", json={"a": 3, "op": "*", "b": 4})
    assert response.status_code == 200
    assert response.json() == {"result": 12.0}

def test_calculate_division():
    response = client.post("/api/calculate", json={"a": 10, "op": "/", "b": 2})
    assert response.status_code == 200
    assert response.json() == {"result": 5.0}

def test_calculate_division_by_zero():
    response = client.post("/api/calculate", json={"a": 10, "op": "/", "b": 0})
    assert response.status_code == 200
    assert response.json() == {"result": "Error: Division by zero"}