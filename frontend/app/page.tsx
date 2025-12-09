"use client";

import { useState } from "react";

interface AnalysisResult {
  sentiment: string;
  topics: string[];
  response: string;
}

export default function Home() {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!feedback.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: feedback }),
      });

      if (!res.ok) {
        throw new Error("Failed to analyze feedback");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError("An error occurred while communicating with the AI.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col font-sans text-gray-900 overflow-hidden">
      {/* Header */}
      <div className="flex-none text-center py-6 border-b border-gray-200 bg-white shadow-sm z-10">
        <h1 className="text-3xl font-extrabold text-indigo-600 tracking-tight">
          Smart Feedback Analyzer
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Powered by Google Gemini
        </p>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex w-full transition-all duration-500 ease-in-out ${result ? 'items-stretch p-6 gap-6' : 'items-center justify-center p-4'}`}>

        {/* Left Side: Input (Centered if no result, Left Col if result) */}
        <div className={`transition-all duration-500 ease-in-out ${result ? 'w-1/2 h-full flex flex-col' : 'w-full max-w-3xl flex-none'}`}>
          <div className="bg-white shadow-xl rounded-2xl p-6 h-full flex flex-col border border-gray-100">
            <div className="flex-1 flex flex-col mb-4">
              <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-2">
                Customer Feedback
              </label>
              <textarea
                id="feedback"
                className="flex-1 w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white shadow-inner focus:border-indigo-500 focus:ring-indigo-500 sm:text-base p-4 border resize-none transition-colors"
                placeholder="Paste customer review or email here..."
                value={feedback}
                rows={10}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </div>

            <div className="flex-none">
              <button
                onClick={handleAnalyze}
                disabled={loading || !feedback.trim()}
                className={`w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform hover:-translate-y-0.5 ${loading ? "opacity-75 cursor-wait" : ""
                  }`}
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </span>
                ) : (
                  "Analyze Feedback"
                )}
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-lg bg-red-50 p-4 border border-red-100 animate-in fade-in slide-in-from-top-2">
                <div className="flex">
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">{error}</h3>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Results (Only visible if result exists) */}
        {result && (
          <div className="w-1/2 h-full flex flex-col space-y-6 overflow-hidden animate-in fade-in slide-in-from-right-8 duration-700 fill-mode-forwards">
            {/* Sentiment & Topics */}
            <div className="bg-white shadow-xl rounded-2xl p-6 border-t-4 border-indigo-500 flex-none">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Analysis
              </h3>

              <div className="flex items-start gap-8">
                <div>
                  <span className="text-xs text-gray-400 uppercase tracking-wider font-bold block mb-2">
                    Sentiment
                  </span>
                  <span
                    className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${result.sentiment.toLowerCase().includes("positive")
                        ? "bg-green-100 text-green-700 border border-green-200"
                        : result.sentiment.toLowerCase().includes("negative")
                          ? "bg-red-100 text-red-700 border border-red-200"
                          : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                  >
                    {result.sentiment}
                  </span>
                </div>

                <div className="flex-1">
                  <span className="text-xs text-gray-400 uppercase tracking-wider font-bold block mb-2">
                    Key Topics
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {result.topics.map((topic, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-blue-50 text-blue-700 border border-blue-100"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Generated Response */}
            <div className="bg-white shadow-xl rounded-2xl p-6 border-t-4 border-purple-500 flex-1 flex flex-col min-h-0 relative group">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 flex-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Draft Response
              </h3>
              <div className="bg-gray-50 rounded-xl p-5 text-gray-700 text-sm whitespace-pre-wrap leading-relaxed border border-gray-200 flex-1 overflow-y-auto font-mono shadow-inner">
                {result.response}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(result.response)}
                className="absolute top-6 right-6 p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                title="Copy to Clipboard"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                  <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
