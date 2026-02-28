'use client';
import React, { useState, useEffect, useRef } from 'react';

const PuBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "👋 Hi! I'm PuBot. Ask me anything related to hostel food, mess, canteen, or your orders." }
  ]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // 👉 DIRECT API KEY (no env)
  // const GROQ_API_KEY = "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";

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
                "You are PuBot, a smart assistant for PU Hostellers. Answer questions about mess menu, canteen prices, timings, hostel food issues, dashboard usage, and order updates."
            },
            { role: "user", content: input }
          ],
          temperature: 0.7,
          max_tokens: 400
        })
      });

      const data = await res.json();
      const reply =
        data?.choices?.[0]?.message?.content || "🤖 Sorry, I couldn't understand.";

      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);

    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'bot', text: "❌ API Error. Please try again." }
      ]);
    }

    setLoading(false);
  };


  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };


  return (
    <>
      {/* Floating button */}
      <div className="chat-float-btn">
        {!isOpen && (
          <button className="btn" onClick={() => setIsOpen(true)}>
            💬
          </button>
        )}
      </div>


      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window">

          {/* Header */}
          <div className="chat-header">
            <h2>PuBot</h2>
            <button className="close-btn" onClick={() => setIsOpen(false)}>×</button>
          </div>

          {/* Messages */}
          <div className="chat-body">
            {messages.map((msg, index) => (
              <div key={index} className={`msg-row ${msg.sender}`}>
                <div className={`msg-bubble ${msg.sender}`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="typing">
                <span></span><span></span><span></span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask PuBot anything..."
            />
            <button onClick={sendMessage} disabled={!input}>
              ➤
            </button>
          </div>
        </div>
      )}

      {/* Inject CSS */}
      <style jsx>{`
        /* Floating Button */
        .chat-float-btn {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 999;
        }
        .btn {
          background: linear-gradient(135deg, #6366f1, #a855f7);
          color: white;
          padding: 16px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          font-size: 20px;
          transition: 0.3s;
        }
        .btn:hover {
          transform: scale(1.1);
        }

        /* Chat Window */
        .chat-window {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 380px;
          height: 520px;
          background: white;
          border-radius: 12px;
          box-shadow: 0px 4px 14px rgba(0,0,0,0.2);
          display: flex;
          flex-direction: column;
          animation: fadeIn .3s ease-out;
        }

        /* Header */
        .chat-header {
          background: linear-gradient(90deg, #6366f1, #a855f7);
          padding: 14px;
          color: white;
          font-weight: bold;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-radius: 12px 12px 0 0;
        }
        .close-btn {
          background: none;
          color: white;
          font-size: 24px;
          border: none;
          cursor: pointer;
        }

        /* Messages */
        .chat-body {
          flex: 1;
          padding: 12px;
          overflow-y: auto;
          background: #f7f7f7;
        }
        .msg-row {
          display: flex;
          margin-bottom: 10px;
        }
        .msg-row.user {
          justify-content: flex-end;
        }
        .msg-row.bot {
          justify-content: flex-start;
        }
        .msg-bubble {
          max-width: 70%;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 14px;
        }
        .msg-bubble.user {
          background: #3b82f6;
          color: white;
          border-bottom-right-radius: 0;
        }
        .msg-bubble.bot {
          background: #6366f1;
          color: white;
          border-bottom-left-radius: 0;
        }

        /* Typing dots */
        .typing span {
          width: 8px; height: 8px;
          background: #999;
          margin-right: 4px;
          display: inline-block;
          border-radius: 50%;
          animation: blink 1.4s infinite both;
        }
        @keyframes blink {
          0% { opacity: .2; }
          20% { opacity: 1; }
          100% { opacity: .2; }
        }

        /* Input */
        .chat-input {
          display: flex;
          padding: 10px;
          border-top: 1px solid #ddd;
          background: white;
        }
        .chat-input input {
          flex: 1;
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 8px;
          outline: none;
        }
        .chat-input button {
          margin-left: 8px;
          background: #6366f1;
          color: white;
          border: none;
          padding: 10px 16px;
          font-size: 18px;
          border-radius: 8px;
          cursor: pointer;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default PuBot;
