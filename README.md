# Calculator Service

A single FastAPI application serving a calculator frontend and API.

## Quick Start

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open http://localhost:8000 in your browser.

## API

- `GET /health` → returns 200
- `POST /api/calculate` → expects `{"a": number, "op": string ("+" | "-" | "*" | "/"), "b": number}` and returns `{"result": number}`

## Deployment

Build the Docker image:

```bash
docker build -t calculator-service .
docker run -p 8000:8000 calculator-service
```
```