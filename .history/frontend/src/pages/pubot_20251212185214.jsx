'use client';
import React, { useState, useEffect, useRef } from 'react';
import '../pubot.css';

const PuBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "👋 Hi! I'm PuBot. Ask me anything related to hostel food, mess, canteen, or your orders." }
  ]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  const GROQ_API_KEY = "YOUR_API_KEY_HERE";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content:
                "You are PuBot, a helpful assistant for PU hostellers."
            },
            { role: "user", content: input }
          ],
          temperature: 0.7,
          max_tokens: 400
        })
      });

      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content || "🤖 Couldn't process that.";
      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: "❌ Error: " + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {!isOpen && (
        <button className="pubot-btn" onClick={() => setIsOpen(true)}>
          💬
        </button>
      )}

      {isOpen && (
        <div className="pubot-window">
          <div className="pubot-header">
            <span>PuBot</span>
            <span className="pubot-close" onClick={() => setIsOpen(false)}>×</span>
          </div>

          <div className="pubot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={msg.sender === 'user' ? 'msg-user' : 'msg-bot'}>
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="loading-dots">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="pubot-input-area">
            <input
              className="pubot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask PuBot anything..."
            />
            <button className="pubot-send" onClick={sendMessage}>➤</button>
          </div>
        </div>
      )}
    </>
  );
};

export default PuBot;
