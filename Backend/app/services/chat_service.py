from collections import defaultdict, Counter
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from models.chat_messages import ChatMessage
from models.user_exercise_data import UserExerciseData
from services.llm import generate_response

async def handle_user_message(
    db: AsyncSession,
    user_id: int,
    text: str
) -> str:

    db.add(ChatMessage(user_id=user_id, sender="user", message=text))
    await db.commit()

    q_all = await db.execute(
        select(UserExerciseData)
        .where(UserExerciseData.user_id == user_id)
    )
    all_data = q_all.scalars().all()

    if all_data:
        total    = len(all_data)
        avg_score = sum(d.score for d in all_data) / total
        top_ex   = Counter(d.exercise_name for d in all_data).most_common(1)[0][0]

        groups = defaultdict(list)
        for d in all_data:
            groups[d.exercise_name].append(d)

        lines = []
        for ex_name, recs in groups.items():
            recs_sorted = sorted(recs, key=lambda d: d.workout_date)
            first3 = recs_sorted[:3]
            last3  = recs_sorted[-3:]

            fmt = lambda lst: ", ".join(
                f"{r.workout_date:%Y-%m-%d} ({r.score:.1f})" for r in lst
            )
            lines.append(
                f"• **{ex_name}**: first sessions: {fmt(first3)}; "
                f"recent sessions: {fmt(last3)}"
            )

        exercise_block = "\n".join(lines)
        data_block = (
            f"You’ve completed {total} sessions, averaging {avg_score:.1f} points, "
            f"and your top exercise is '{top_ex}'.\n\n"
            f"Here’s how you did on each exercise:\n"
            f"{exercise_block}"
        )
    else:
        data_block = "You have no recorded workout history yet."

    q_hist = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.user_id == user_id)
        .order_by(ChatMessage.created_at.desc())
        .limit(6)
    )
    recent = q_hist.scalars().all()[::-1]
    history_block = "\n".join(
        f"{m.sender.capitalize()}: {m.message}" for m in recent
    ) or "(no prior conversation)"

    reply = generate_response(data_block, history_block, text)
    db.add(ChatMessage(user_id=user_id, sender="bot", message=reply))
    await db.commit()

    return reply
