import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers import upload, query
from services.endee_client import initialize_index

load_dotenv()

app = FastAPI(title="Event Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api", tags=["upload"])
app.include_router(query.router, prefix="/api", tags=["query"])

@app.on_event("startup")
async def startup_event():
    # Attempt to initialize endee index on startup
    # Note: embedder model will load lazily on first call due to the singleton initialization
    try:
        await initialize_index()
    except Exception as e:
        print(f"Warning: could not initialize index on startup: {e}")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Event Assistant API is running"}
