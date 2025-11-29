import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

// Your backend API URL
const API = "http://127.0.0.1:5000";

export default function Chat() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! I am your AI Travel Assistant. How can I help you today?" }
  ]);

  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef(null);
  const endRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Voice recognition setup
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = false;

    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + txt : txt));
    };

    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);

    recognitionRef.current = rec;
  }, []);

  // Toggle voice
  function toggleListen() {
    if (!recognitionRef.current)
      return alert("Voice input is not supported on this browser.");

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  }

  // Send message to backend
  async function sendMessage() {
    const q = input.trim();
    if (!q) return;

    // Add user message
    setMessages((m) => [...m, { from: "user", text: q }]);
    setInput("");

    try {
      const resp = await axios.post(`${API}/chat`, { message: q });
      const reply = resp.data?.reply || "I couldn't generate a response.";
      // Add bot reply
      setMessages((m) => [...m, { from: "bot", text: reply }]);
    } catch (error) {
      setMessages((m) => [
        ...m,
        { from: "bot", text: "⚠ Error talking to server." },
      ]);
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold">AI Travel Chat</h2>

      <div className="mt-4 grid grid-cols-1 gap-4">
        {/* Chat Box */}
        <div
          className="p-4 bg-white rounded-2xl shadow flex flex-col"
          style={{ minHeight: "60vh" }}
        >
          {/* Messages */}
          <div className="flex-1 overflow-auto space-y-3 p-2">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "text-right" : ""}>
                <div
                  className={`${
                    m.from === "user"
                      ? "ml-auto inline-block bg-indigo-600 text-white"
                      : "inline-block bg-gray-200 text-gray-800"
                  } px-4 py-2 rounded-2xl max-w-[80%]`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef}></div>
          </div>

          {/* Input */}
          <div className="mt-3 flex gap-3">
            <button
              onClick={toggleListen}
              className={`px-4 py-2 rounded-full border ${
                listening ? "bg-red-500 text-white" : "bg-white"
              }`}
            >
              {listening ? "Listening..." : "🎤 Voice"}
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Ask me anything about travel…"
              className="flex-1 p-3 rounded-full border"
            />

            <button
              onClick={sendMessage}
              className="px-4 py-2 rounded-full bg-indigo-600 text-white"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
