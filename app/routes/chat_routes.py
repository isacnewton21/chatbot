from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models import User, Conversation, Message
from app.schemas import ChatMessageRequest, ChatMessageResponse
from app.security import get_optional_user
from app.chatbot_service import ChatbotService

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/message", response_model=ChatMessageResponse)
def send_chat_message(
    req: ChatMessageRequest,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    asked_by = f"user_{user.id}" if user else "guest"
    
    # 1. Get answer from Rule-based Chatbot Engine
    bot_reply, is_matched = ChatbotService.get_response(db, req.message, asked_by=asked_by)

    conversation_id = req.conversation_id

    # 2. If user is logged in, save conversation and messages to MySQL DB
    if user:
        conv = None
        if conversation_id:
            conv = db.query(Conversation).filter(
                Conversation.id == conversation_id,
                Conversation.user_id == user.id
            ).first()

        if not conv:
            title = req.message[:30] + "..." if len(req.message) > 30 else req.message
            conv = Conversation(user_id=user.id, title=title)
            db.add(conv)
            db.commit()
            db.refresh(conv)
            conversation_id = conv.id

        user_msg = Message(
            conversation_id=conversation_id,
            sender="user",
            message=req.message
        )
        bot_msg = Message(
            conversation_id=conversation_id,
            sender="bot",
            message=bot_reply
        )
        db.add_all([user_msg, bot_msg])
        db.commit()

    return {
        "conversation_id": conversation_id,
        "user_message": req.message,
        "bot_response": bot_reply,
        "matched_from_knowledge": is_matched
    }