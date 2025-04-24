from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import get_current_user
from models.user import User
from database import get_db
from models.chat_messages import ChatMessage
from services.chat_service import handle_user_message

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatIn(BaseModel):
    message: str


@router.post("/send")
async def send(msg: ChatIn,current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    Accepts a user message, saves it, invokes the LLM-based chat service,
    persists the bot reply, and returns it.
    """
    try:
        reply = await handle_user_message(db, msg.user_id, msg.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail="Chat service error")
    return {"reply": reply}


@router.get("/history/")
async def history(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    Returns the full chat history for a given user, ordered by timestamp.
    """
    result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at)
    )
    messages = result.scalars().all()
    return [
        {
            "sender": m.sender,
            "message": m.message,
            "time": m.created_at.isoformat(),
        }
        for m in messages
    ]
