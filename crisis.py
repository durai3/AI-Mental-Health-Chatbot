from typing import List

CRISIS_KEYWORDS: List[str] = [
    "suicide",
    "self-harm",
    "depression",
    "anxiety",
    "hopeless",
    "worthless",
    "overwhelmed",
    "panic attack",
    "cutting",
    "end my life",
    "can't go on",
    "need help",
    "feeling trapped",
    "dark thoughts",
    "want to die",
    "no way out",
    "cry for help",
    "mental breakdown",
    "feeling alone",
    "numb",
    "desperate",
]

SAFETY_MESSAGE = (
    "It seems like you're going through a really tough time. "
    "Please consider reaching out to a mental health professional or a trusted person in your life. "
    "You are not alone, and there are people who want to help you."
    "Please contact a crisis hotline or seek immediate assistance if you are in danger."
    "Singapore Helpline: 1800-221-4444, USA National"
    "You Matter!"
)

def contains_crisis_keywords(text: str) -> bool:
    """Check if the user input contains any crisis-related keywords."""
    user_input_lower = text.lower()
    return any(keyword in user_input_lower for keyword in CRISIS_KEYWORDS)