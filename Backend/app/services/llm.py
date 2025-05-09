import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

# client = Groq(api_key=os.getenv("GROQ_API_KEY"))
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

    try:
        completion = client.chat.completions.create(
        model=MODEL_ID,
        messages=messages,
        temperature=0.7,
        max_tokens=150,
        top_p=0.9,
        stream=False,  
        )
        print("COMPLETION: ", completion)
    except Exception as e:
        print("BOOOOOOOOOOOOOOOOOOOOOOOOOooo")
        print(e)
        return "Sorry, I couldn't process your request. Please try again later."

    return completion.choices[0].message.content.strip()
