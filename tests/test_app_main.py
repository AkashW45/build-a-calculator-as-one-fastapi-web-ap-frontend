from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_calculate_addition():
    response = client.post("/api/calculate", json={"a": 5, "op": "+", "b": 3})
    assert response.status_code == 200
    assert response.json() == {"result": 8.0}

def test_calculate_subtraction():
    response = client.post("/api/calculate", json={"a": 10, "op": "-", "b": 4})
    assert response.status_code == 200
    assert response.json() == {"result": 6.0}

def test_calculate_multiplication():
    response = client.post("/api/calculate", json={"a": 3, "op": "*", "b": 7})
    assert response.status_code == 200
    assert response.json() == {"result": 21.0}

def test_calculate_division():
    response = client.post("/api/calculate", json={"a": 15, "op": "/", "b": 5})
    assert response.status_code == 200
    assert response.json() == {"result": 3.0}

def test_calculate_division_by_zero():
    response = client.post("/api/calculate", json={"a": 10, "op": "/", "b": 0})
    assert response.status_code == 200
    assert response.json() == {"result": "Error: Division by zero"}

def test_calculate_unsupported_operation():
    response = client.post("/api/calculate", json={"a": 10, "op": "^", "b": 2})
    assert response.status_code == 200
    assert response.json() == {"result": "Error: Unsupported operation"}

def test_frontend_served():
    response = client.get("/")
    assert response.status_code == 200
    # Static files with html=True will serve index.html, content-type text/html
    assert "text/html" in response.headers["content-type"]