import os
from dotenv import load_dotenv

load_dotenv()

query_engine = None

try:
    from llama_index.core import VectorStoreIndex, SimpleDirectoryReader
    from llama_index.llms.openai import OpenAI as LlamaOpenAI
    
    llama_llm = LlamaOpenAI(model="gpt-3.5-latest", api_key=os.getenv("OPENAI_API_KEY"), temperature=0.7)
    
    # Load documents from 'documents' folder if it exists
    try:
        documents = SimpleDirectoryReader('documents').load_data()
        index = VectorStoreIndex.from_documents(documents)
        query_engine = index.as_query_engine(llm=llama_llm)
    except Exception as e:
        print(f"Warning: Could not load documents. Error: {e}")
        query_engine = None
except ImportError:
    print("Warning: llama_index not installed. Document query feature disabled.")

def query_documents(user_query: str) -> str:
    if query_engine is None:
        return "No documents loaded. Please add documents to the 'documents' folder."
    response = query_engine.query(user_query)
    return str(response)

