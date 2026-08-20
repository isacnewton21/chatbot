from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Admin, User, Conversation, Message, ChatbotKnowledge, Category, UnansweredQuestion
from app.schemas import (
    LoginRequest, TokenResponse, CategoryCreate, CategoryResponse,
    KnowledgeCreate, KnowledgeUpdate, KnowledgeResponse, AnalyticsResponse
)
from app.security import hash_password, verify_password, create_access_token, get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin Panel"])


@router.post("/login", response_model=TokenResponse)
def admin_login(req: LoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == req.email).first()
    if not admin or not verify_password(req.password, admin.password_hash):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    token = create_access_token({"sub": str(admin.id), "role": "admin", "email": admin.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "admin",
        "user": {"id": admin.id, "name": admin.name, "email": admin.email}
    }


# Auto-seed Default Admin & sample FAQs for quick testing
@router.post("/seed-init")
def seed_initial_data(db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == "admin@chatbot.com").first()
    if not admin:
        admin = Admin(
            name="Super Admin",
            email="admin@chatbot.com",
            password_hash=hash_password("admin123"),
            role="admin"
        )
        db.add(admin)

    general_cat = db.query(Category).filter(Category.name == "General").first()
    if not general_cat:
        general_cat = Category(name="General", description="General greetings and FAQs")
        services_cat = Category(name="Services", description="Service related questions")
        db.add_all([general_cat, services_cat])
        db.commit()
        db.refresh(general_cat)
        db.refresh(services_cat)

    if db.query(ChatbotKnowledge).count() == 0:
        samples = [
            ChatbotKnowledge(question="Hi", answer="Hello! Welcome to our chatbot. How can I help you today?", category_id=general_cat.id, status="active"),
            ChatbotKnowledge(question="What services do you provide?", answer="We provide AC Repair, Plumbing, Electrical, and Painting services.", status="active"),
            ChatbotKnowledge(question="What are your working hours?", answer="We are available Monday to Saturday from 9 AM to 6 PM.", status="active"),
            ChatbotKnowledge(question="How can I contact support?", answer="You can email us at support@company.com or call +91-9876543210.", status="active")
        ]
        db.add_all(samples)

    db.commit()
    return {"message": "Admin & initial knowledge seeded! Admin Login: admin@chatbot.com / admin123"}


# --- KNOWLEDGE CRUD ---
@router.get("/knowledge", response_model=List[KnowledgeResponse])
def list_all_knowledge(db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    return db.query(ChatbotKnowledge).order_by(ChatbotKnowledge.id.desc()).all()


@router.post("/knowledge", response_model=KnowledgeResponse)
def create_knowledge(req: KnowledgeCreate, db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    item = ChatbotKnowledge(
        question=req.question,
        answer=req.answer,
        category_id=req.category_id,
        status=req.status or "active"
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/knowledge/{knowledge_id}", response_model=KnowledgeResponse)
def update_knowledge(
    knowledge_id: int,
    req: KnowledgeUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    item = db.query(ChatbotKnowledge).filter(ChatbotKnowledge.id == knowledge_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Knowledge item not found")

    if req.question is not None:
        item.question = req.question
    if req.answer is not None:
        item.answer = req.answer
    if req.category_id is not None:
        item.category_id = req.category_id
    if req.status is not None:
        item.status = req.status

    db.commit()
    db.refresh(item)
    return item


@router.delete("/knowledge/{knowledge_id}")
def delete_knowledge(knowledge_id: int, db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    item = db.query(ChatbotKnowledge).filter(ChatbotKnowledge.id == knowledge_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Knowledge item not found")

    db.delete(item)
    db.commit()
    return {"message": "Knowledge deleted successfully"}


# --- CATEGORIES CRUD ---
@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    return db.query(Category).all()


@router.post("/categories", response_model=CategoryResponse)
def create_category(req: CategoryCreate, db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    cat = Category(name=req.name, description=req.description, status=req.status or "active")
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


# --- ANALYTICS ---
@router.get("/analytics", response_model=AnalyticsResponse)
def get_admin_analytics(db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    total_users = db.query(User).count()
    total_convs = db.query(Conversation).count()
    total_msgs = db.query(Message).count()
    total_know = db.query(ChatbotKnowledge).count()
    active_know = db.query(ChatbotKnowledge).filter(ChatbotKnowledge.status == "active").count()
    unanswered = db.query(UnansweredQuestion).filter(UnansweredQuestion.status == "pending").count()

    popular = [
        {"question": "What services do you provide?", "count": 28},
        {"question": "What are your working hours?", "count": 19},
        {"question": "How can I contact support?", "count": 14}
    ]

    return {
        "total_users": total_users,
        "total_conversations": total_convs,
        "total_messages": total_msgs,
        "total_knowledge": total_know,
        "active_knowledge": active_know,
        "unanswered_count": unanswered,
        "popular_questions": popular
    }


@router.get("/unanswered")
def get_unanswered_questions(db: Session = Depends(get_db), admin: Admin = Depends(get_current_admin)):
    return db.query(UnansweredQuestion).order_by(UnansweredQuestion.created_at.desc()).all()