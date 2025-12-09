from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import google.generativeai as genai
import json

load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("Warning: GEMINI_API_KEY not found in environment variables.")
else:
    genai.configure(api_key=api_key)

app = FastAPI()

# Enable CORS for frontend
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisRequest(BaseModel):
    text: str

class AnalysisResponse(BaseModel):
    sentiment: str
    topics: list[str]
    response: str

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Feedback Analyzer API is running"}

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_feedback(request: AnalysisRequest):
    if not api_key:
         raise HTTPException(status_code=500, detail="Gemini API Key not configured")

    model = genai.GenerativeModel('gemini-2.5-flash')
    
    prompt = f"""
    Role: You are an expert Customer Review Analyzer and Response Specialist.
    
    Task: Analyze the customer feedback below and provide a structured JSON response.

    Instructions:
    1. Sentiment: Determine the overall sentiment. Options: "Positive", "Negative", "Neutral", or "Mixed".
    2. Topics: Extract 1-3 distinct topics mentioned (e.g., Shipping, Packaging, Product Quality, Customer Service).
    3. Response: Draft a polite, professional, and empathetic response. 
       - If positive: Thank them warmly.
       - If negative/mixed: Apologize for specific issues and assure them the team is looking into it.
       - Tone: Helpful, human, and concise (max 3-4 sentences).

    Format: Return ONLY a valid JSON object with keys: "sentiment", "topics" (list of strings), and "response".

    Customer Feedback:
    "{request.text}"
    """

    try:
        result = model.generate_content(prompt)
        # Cleanup json response if it contains markdown formatting
        text_response = result.text.replace('```json', '').replace('```', '')
        data = json.loads(text_response)
        
        return AnalysisResponse(
            sentiment=data.get("sentiment", "Neutral"),
            topics=data.get("topics", []),
            response=data.get("response", "Could not generate response.")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
