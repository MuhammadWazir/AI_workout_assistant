# app/services/llm.py

import os
from groq import Groq

client = Groq(api_key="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")

MODEL_ID = "meta-llama/llama-4-scout-17b-16e-instruct"

def generate_response(data_block: str, history_block: str, user_text: str) -> str:

    messages = [
        {
            "role": "system",
            "content": (
                "You are a friendly, knowledgeable fitness coach. "
                "Use the user’s workout summary and recent conversation to give clear, actionable advice."
            )
        },
        {
            "role": "user",
            "content": (
                f"{data_block}\n\n"
                f"Recent conversation:\n{history_block}\n\n"
                f"User: {user_text}"
            )
        }
    ]

    # 4) Fire off the request; stream=False for simplicity
    completion = client.chat.completions.create(
        model=MODEL_ID,
        messages=messages,
        temperature=0.7,
        max_tokens=150,
        top_p=0.9,
        stream=False,   # set True if you want to consume chunks
    )

    # 5) Extract and return the assistant’s reply
    return completion.choices[0].message.content.strip()
