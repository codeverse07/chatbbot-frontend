import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL;

function App() {
  // UI states
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi 👋 I’m Phi. How can I help you today?" }
  ]);
  const [typing, setTyping] = useState(false);

  // sounds
  const clickSound = useRef(null);
  const iconSound = useRef(null);

  // Theme handling
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Load sounds
  useEffect(() => {
    clickSound.current = new Audio("/click.mp3");
    iconSound.current = new Audio("/click.mp3");
  }, []);

  const toggleTheme = () => {
    clickSound.current?.play().catch(() => {});
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  const toggleChat = () => {
    iconSound.current?.play().catch(() => {});
    if (navigator.vibrate) navigator.vibrate(20);
    setOpen(prev => !prev);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    clickSound.current?.play().catch(() => {});
    if (navigator.vibrate) navigator.vibrate(30);

    const messageToSend = input;
    setMessages(prev => [...prev, { from: "user", text: messageToSend }]);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: messageToSend })
      });

      if (!res.ok) {
        throw new Error("Backend error");
      }

      const data = await res.json();

      setTimeout(() => {
        setTyping(false);
        setMessages(prev => [
          ...prev,
          { from: "bot", text: data.reply }
        ]);
        if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
      }, 600);

    } catch (err) {
      setTyping(false);
      setMessages(prev => [
        ...prev,
        { from: "bot", text: "⚠️ Service is temporarily unavailable." }
      ]);
    }
  };

  return (
    <div className="chat-widget">
      <div className="chat-icon" onClick={toggleChat}>🤖</div>

      {open && (
        <div className="chatbox">
          <div className="chat-header">
            <span>AI Assistant</span>
            <button onClick={toggleTheme}>
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>

          <div className="chat-body">
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.from}`}>
                {m.text}
              </div>
            ))}
            {typing && <div className="typing">● ● ●</div>}
          </div>

          <div className="chat-input">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your message…"
              onKeyDown={e => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>➤</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
