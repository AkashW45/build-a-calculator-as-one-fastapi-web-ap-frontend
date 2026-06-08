from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_calculate_add():
    response = client.post("/api/calculate", json={"a": 3, "op": "+", "b": 5})
    assert response.status_code == 200
    assert response.json() == {"result": 8.0}

def test_calculate_subtract():
    response = client.post("/api/calculate", json={"a": 10, "op": "-", "b": 3})
    assert response.status_code == 200
    assert response.json() == {"result": 7.0}

def test_calculate_multiply():
    response = client.post("/api/calculate", json={"a": 4, "op": "*", "b": 5})
    assert response.status_code == 200
    assert response.json() == {"result": 20.0}

def test_calculate_divide():
    response = client.post("/api/calculate", json={"a": 10, "op": "/", "b": 2})
    assert response.status_code == 200
    assert response.json() == {"result": 5.0}

def test_calculate_divide_by_zero():
    response = client.post("/api/calculate", json={"a": 10, "op": "/", "b": 0})
    assert response.status_code == 200
    assert response.json()["result"] == "Error: Division by zero"

def test_calculate_invalid_op():
    response = client.post("/api/calculate", json={"a": 1, "op": "^", "b": 2})
    assert response.status_code == 200
    assert response.json()["result"] == "Error: Unsupported operation"

def test_static_html_served():
    response = client.get("/")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
