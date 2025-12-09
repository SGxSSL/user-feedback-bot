# Smart Feedback Analyzer

A Next.js + Python (FastAPI) application that uses Google Gemini to analyze customer feedback.

## Setup

1.  **Backend Setup**:
    -   Navigate to `backend` folder.
    -   Install dependencies (already done if you let the agent finish):
        ```bash
        pip install -r requirements.txt
        ```
    -   **IMPORTANT**: Open `backend/.env` and paste your Google Gemini API Key:
        ```
        GEMINI_API_KEY=your_key_here
        ```
    -   Run the server:
        ```bash
        python -m uvicorn main:app --reload --port 8000
        ```

2.  **Frontend Setup**:
    -   Navigate to `frontend` folder.
    -   Install dependencies (already done):
        ```bash
        npm install
        ```
    -   Run the development server:
        ```bash
        npm run dev
        ```

## Usage
1.  Open [http://localhost:3002](http://localhost:3002).
2.  Paste a customer review.
3.  Click "Analyze Feedback".
