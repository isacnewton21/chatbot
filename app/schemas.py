from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# --- AUTH SCHEMAS ---
class UserRegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user: dict


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- CHAT SCHEMAS ---
class ChatMessageRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None


class ChatMessageResponse(BaseModel):
    conversation_id: Optional[int] = None
    user_message: str
    bot_response: str
    matched_from_knowledge: bool


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender: str
    message: str
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationResponse(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: Optional[int] = 0

    class Config:
        from_attributes = True


# --- KNOWLEDGE & CATEGORY SCHEMAS ---
class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    status: Optional[str] = "active"


class CategoryResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class KnowledgeCreate(BaseModel):
    question: str
    answer: str
    category_id: Optional[int] = None
    status: Optional[str] = "active"


class KnowledgeUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category_id: Optional[int] = None
    status: Optional[str] = None


class KnowledgeResponse(BaseModel):
    id: int
    question: str
    answer: str
    category_id: Optional[int] = None
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- UNANSWERED QUESTIONS SCHEMA ---
class UnansweredResponse(BaseModel):
    id: int
    question: str
    user_id: Optional[int] = None
    is_resolved: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- ANALYTICS SCHEMAS ---
class AnalyticsResponse(BaseModel):
    total_users: int
    total_conversations: int
    total_messages: int
    total_knowledge: int
    active_knowledge: int
    unanswered_count: int
    popular_questions: Optional[List[dict]] = []