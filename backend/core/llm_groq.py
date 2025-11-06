import os, requests

def ask_groq(contexts, question):
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    prompt = (
        "You are FreightAI. Use the provided freight context to answer concisely.\n\n"
        f"Context:\n{contexts}\n\nQuestion:\n{question}\n\nAnswer:"
    )
    res = requests.post(
        "https://api.groq.com/openai/v1/chat/completions",
        headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
        json={
            "model": "mixtral-8x7b",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.2,
        },
    )
    return res.json()["choices"][0]["message"]["content"]
