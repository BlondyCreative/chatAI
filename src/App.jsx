import { useState, useEffect, useRef } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useNavigate } from "react-router-dom";
import "./App.css";
import sphere from "./assets/sphereAI.png";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export default function App() {
  const [user, setUser] = useState(null);

  const [history, setHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const chatEndRef = useRef(null);

  // ⭐ Load user + per-user chat history
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    const saved = localStorage.getItem(`chatHistory_${parsedUser.email}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setHistory(parsed);

      if (parsed.length > 0) {
        const last = parsed[parsed.length - 1];
        setCurrentChatId(last.id);
        setMessages(last.messages || []);
      }
    }
  }, []);

  // ⭐ Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function safeGenerate(question, retries = 3) {
    try {
      return await model.generateContent({
        contents: [{ role: "user", parts: [{ text: question }] }],
      });
    } catch (err) {
      if (retries > 0 && err.message.includes("503")) {
        await new Promise((r) => setTimeout(r, 500));
        return safeGenerate(question, retries - 1);
      }
      throw err;
    }
  }

  // ⭐ Save history safely
  const persistHistory = (updater) => {
    setHistory((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (user?.email) {
        localStorage.setItem(`chatHistory_${user.email}`, JSON.stringify(next));
      }
      return next;
    });
  };

  // ⭐ Send message
  const askGemini = async (text) => {
    if (!text.trim() || isLoading) return;

    const question = text.trim();
    const userMsg = { role: "user", content: question };

    // Create chat if none exists
    let activeId = currentChatId;
    if (!activeId) {
      const newChat = {
        id: crypto.randomUUID(),
        title: question,
        messages: [],
      };

      const updated = [...history, newChat];
      persistHistory(updated);

      activeId = newChat.id;
      setCurrentChatId(activeId);
      setMessages([]);
    }

    // Add user message
    const updatedMsgs = [...messages, userMsg];
    setMessages(updatedMsgs);

    persistHistory((prev) =>
      prev.map((chat) =>
        chat.id === activeId
          ? { ...chat, messages: updatedMsgs, title: updatedMsgs[0]?.content }
          : chat,
      ),
    );

    setInput("");
    setIsLoading(true);

    try {
      const result = await safeGenerate(question);
      const reply = result.response.text();
      const assistantMsg = { role: "assistant", content: reply };

      const finalMsgs = [...updatedMsgs, assistantMsg];
      setMessages(finalMsgs);

      persistHistory((prev) =>
        prev.map((chat) =>
          chat.id === activeId ? { ...chat, messages: finalMsgs } : chat,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isHome = !messages || messages.length === 0;

  return (
    <div className="full-screen-app">
      {/* ⭐ SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <button
            className="new-chat-btn"
            onClick={() => {
              const newChat = {
                id: crypto.randomUUID(),
                title: "New Chat",
                messages: [],
              };

              const updated = [...history, newChat];
              persistHistory(updated);

              setCurrentChatId(newChat.id);
              setMessages([]);
            }}
          >
            + New Chat
          </button>
        </div>

        <h3 className="sidebar-title">Chat History</h3>

        <div className="history-list">
          {history.length === 0 && (
            <p className="empty-history">No conversations yet</p>
          )}

          {history.map((chat) => (
            <div
              key={chat.id}
              className="history-item"
              onClick={() => {
                setCurrentChatId(chat.id);
                setMessages(chat.messages || []);
              }}
            >
              <p className="history-preview">
                {(chat.title || "Untitled").slice(0, 28)}...
              </p>
            </div>
          ))}
        </div>

        <div className="sidebar-lower">
          <div className="nav-icon" onClick={() => navigate("/setting")}>
            <img src="../src/assets/gear.png" alt="Settings" />
          </div>
        </div>
      </aside>

      {/* ⭐ MAIN */}
      <main className="main-viewport">
        {/* ⭐ HERO PAGE */}
        {isHome && (
          <div className="hero-wrapper">
            <div className="hero-content">
              <img src={sphere} alt="Sphere" className="hero-logo" />
              <h1 className="hero-title">
                Good Afternoon, {user ? user.name : ""}
              </h1>
              <h2 className="hero-subtitle">
                What’s on <span className="highlight">your mind?</span>
              </h2>

              <div className="hero-input-bar input-bar-shared">
                <span className="wand-icon">🪄</span>

                <input
                  className="hero-input"
                  placeholder="Ask me anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    (e.preventDefault(), askGemini(input))
                  }
                />

                <button
                  className="hero-send-btn"
                  onClick={() => askGemini(input)}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ⭐ CHAT PAGE */}
        {!isHome && (
          <div className="chat-wrapper">
            <div className="chat-window">
              {messages.map((m, i) => (
                <div key={i} className={`bubble-row ${m.role}`}>
                  <div className="bubble">{m.content}</div>
                </div>
              ))}

              {isLoading && (
                <div className="bubble-row assistant">
                  <div className="typing-bubble">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef}></div>
            </div>

            {/* ⭐ SAME INPUT AS HERO BUT AT BOTTOM */}
            <div className="chat-input-wrapper">
              <div className="chat-input-bar input-bar-shared">
                <span className="wand-icon">🪄</span>

                <input
                  className="chat-input"
                  placeholder="Ask me anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    (e.preventDefault(), askGemini(input))
                  }
                />

                <button
                  className="chat-send-btn"
                  onClick={() => askGemini(input)}
                  disabled={isLoading}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
