from __future__ import annotations

import os
from typing import List, Optional, Literal
from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from openai import OpenAI

# =========================
# COMANDOS PARA EJECTURAR PROYECTO
#Frontend: python -m http.server 5500 --bind 127.0.0.1
#Backend:  uvicorn main:app --reload --host 127.0.0.1 --port 8000
# =========================
load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")

if not OPENAI_API_KEY:
    raise RuntimeError("Falta OPENAI_API_KEY en Backend/.env")

client = OpenAI(api_key=OPENAI_API_KEY)

app = FastAPI(title="OpenAI Vocational Chat API", version="1.0.0")

# =========================
# CORS
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5501",
        "http://127.0.0.1:5501",
        "http://localhost:5502",
        "http://127.0.0.1:5502",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Schemas
# =========================
Role = Literal["user", "model"]  # tu frontend manda "model" para la IA

class Part(BaseModel):
    text: str = Field(..., min_length=1)

class Content(BaseModel):
    role: Role
    parts: List[Part]

class ChatRequest(BaseModel):
    contents: List[Content]
    temperature: Optional[float] = 0.6
    max_output_tokens: Optional[int] = 700

class ChatResponse(BaseModel):
    text: str

# =========================
# Helpers
# =========================
def to_openai_input(contents: List[Content]) -> str:
    """
    Convierte tu formato (role + parts[text]) a un bloque de texto único.
    Mantiene el orden para preservar contexto.
    """
    lines = []
    for c in contents:
        role = "assistant" if c.role == "model" else "user"
        text = "\n".join([p.text for p in c.parts]).strip()
        if text:
            lines.append(f"{role.upper()}:\n{text}")
    return "\n\n".join(lines).strip()

# =========================
# Routes
# =========================
@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL}

@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    if not req.contents:
        raise HTTPException(status_code=400, detail="contents vacío")

    prompt = to_openai_input(req.contents)

    try:
        # Responses API
        r = client.responses.create(
            model=MODEL,
            input=prompt,
            temperature=float(req.temperature or 0.6),
            max_output_tokens=int(req.max_output_tokens or 700),
        )

        text = (r.output_text or "").strip()
        if not text:
            raise HTTPException(status_code=500, detail="Respuesta vacía del modelo")

        return {"text": text}

    except Exception as e:
        msg = str(e)

        # Rate limits y cuotas
        if "rate limit" in msg.lower() or "429" in msg:
            raise HTTPException(status_code=429, detail=msg)

        # Auth
        if "401" in msg or "invalid api key" in msg.lower():
            raise HTTPException(status_code=401, detail=msg)

        # Genérico
        raise HTTPException(status_code=500, detail=msg)
