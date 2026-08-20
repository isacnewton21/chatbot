import re
from typing import Tuple
from sqlalchemy.orm import Session
from app.models import ChatbotKnowledge, UnansweredQuestion


class ChatbotService:
    @staticmethod
    def normalize_text(text: str) -> str:
        """Lowercase, strip, and remove special punctuation."""
        if not text:
            return ""
        text = text.lower().strip()
        # Remove special characters
        text = re.sub(r"[^\w\s]", "", text)
        # Remove extra whitespace
        text = re.sub(r"\s+", " ", text)
        return text.strip()

    @classmethod
    def get_response(cls, db: Session, user_query: str, asked_by: str = "guest") -> Tuple[str, bool]:
        """
        Searches the knowledge base for a matching question.
        Returns: (answer_string, is_matched_boolean)
        """
        normalized_query = cls.normalize_text(user_query)

        if not normalized_query:
            return "Please enter a valid message.", False

        # Fetch all active knowledge base items
        active_knowledge = db.query(ChatbotKnowledge).filter(
            ChatbotKnowledge.status == "active"
        ).all()

        # 1. Exact Normalized Match
        for item in active_knowledge:
            if cls.normalize_text(item.question) == normalized_query:
                return item.answer, True

        # 2. Substring / Containment Match
        for item in active_knowledge:
            norm_item_q = cls.normalize_text(item.question)
            if normalized_query in norm_item_q or norm_item_q in normalized_query:
                return item.answer, True

        # 3. Token / Keyword Overlap Match
        query_tokens = set(normalized_query.split())
        best_match = None
        highest_overlap = 0

        for item in active_knowledge:
            item_tokens = set(cls.normalize_text(item.question).split())
            overlap = len(query_tokens.intersection(item_tokens))
            if overlap > highest_overlap and overlap >= 2:
                highest_overlap = overlap
                best_match = item

        if best_match:
            return best_match.answer, True

        # 4. Fallback: Save unanswered question for Admin Review
        unanswered = UnansweredQuestion(
            question=user_query.strip(),
            asked_by=asked_by,
            status="pending"
        )
        db.add(unanswered)
        db.commit()

        fallback_reply = (
            "Sorry, I couldn't find an answer to that question. "
            "Our support team has been notified, and we will update our knowledge base soon!"
        )
        return fallback_reply, False