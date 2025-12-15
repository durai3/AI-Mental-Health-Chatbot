import os
from fastapi import FastAPI
from dotenv import load_dotenv
from models import ChatRequest
from chat_engine import get_response
from crisis import contains_crisis_keywords, SAFETY_MESSAGE
from logger import log_chat
from doc_engine import query_documents

from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI()

#cors means from frontend, we can access backend

#it allows the access from frontend to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this to your frontend's origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Mental Health Chatbot API"}

@app.post("/chat")
def chat_with_memory(chat_request: ChatRequest):
    session_id = chat_request.session_id
    query = chat_request.query
    
    if contains_crisis_keywords(query):
        log_chat(session_id, query, SAFETY_MESSAGE, is_crisis=True)
        return {"response": SAFETY_MESSAGE}
    
    response = get_response(session_id, query)
    log_chat(session_id, query, response, is_crisis=False)
    return {"response": response}

@app.post("/doc_query")
def chat_with_documents(request: ChatRequest):
    session_id = request.session_id
    user_query = request.query
    response = query_documents(user_query)
    log_chat(session_id, user_query, response, is_crisis=False)
    return {"response": response}

@app.post("/doc_check")
def check_with_documents(request: ChatRequest):
    response = query_documents(request.query)
    return {"response": response}
