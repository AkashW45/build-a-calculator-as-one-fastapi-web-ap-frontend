from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI()

class CalculateRequest(BaseModel):
    a: float
    op: str
    b: float

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.post("/api/calculate")
async def calculate(req: CalculateRequest):
    if req.op == "+":
        result = req.a + req.b
    elif req.op == "-":
        result = req.a - req.b
    elif req.op == "*":
        result = req.a * req.b
    elif req.op == "/":
        if req.b == 0:
            result = "Error: Division by zero"
        else:
            result = req.a / req.b
    else:
        result = "Error: Unsupported operation"
    return {"result": result}

# Serve static files after API routes to avoid route conflicts
app.mount("/", StaticFiles(directory="static", html=True), name="static")
