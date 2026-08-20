from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
import app.models

from app.routes.auth_routes import router as auth_router
from app.routes.chat_routes import router as chat_router
from app.routes.conversation_routes import router as conv_router
from app.routes.admin_routes import router as admin_router

# Create database tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Chatbot Management System API",
    description="Production-grade Backend for Guest & User Chat, Admin Panel, and Knowledge Management",
    version="1.0.0"
)

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all Routers
app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(conv_router)
app.include_router(admin_router)


@app.get("/")
def health_check():
    return {
        "status": "online",
        "message": "AI Chatbot API is running! Visit /docs for Swagger UI"
    }