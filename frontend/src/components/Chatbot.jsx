import React, { useState, useRef, useEffect } from "react";
// import "../student.css";
export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: "bot", text: "Hi, how can I help you today?" }]);
  const [input, setInput] = useState("");
  const bodyRef = useRef();

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { from: "user", text: input }]);
    const text = input;
    setInput("");
    setTimeout(() => {
      setMessages(prev => [...prev, { from: "bot", text: `Puhrev: This is a simulated response to "${text}"` }]);
    }, 800);
  };

  return (
    <>
      <button className="fixed bottom-8 right-8 bg-emerald-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg z-50" onClick={() => setOpen(v => !v)}>
        <i className="fas fa-robot"></i>
      </button>

      {open && (
        <div className="fixed bottom-24 right-8 w-80 max-h-96 bg-white border rounded-lg shadow-lg z-50 flex flex-col">
          <div className="p-3 bg-emerald-600 text-white rounded-t-lg flex justify-between items-center">
            <span>Puhrev Chatbot</span>
            <button onClick={() => setOpen(false)} className="text-white">×</button>
          </div>
          <div className="p-3 overflow-auto flex-1" ref={bodyRef}>
            {messages.map((m, i) => (
              <p key={i} className={m.from === "user" ? "text-right" : "text-left"}>
                <span className="text-sm">{m.from === "user" ? "You: " : ""}</span>{m.text}
              </p>
            ))}
          </div>
          <div className="p-3 border-t flex gap-2">
            <input className="flex-1 border rounded px-2 py-1" value={input} onChange={e => setInput(e.target.value)} placeholder="Type your message..." />
            <button onClick={send} className="bg-emerald-600 text-white px-3 py-1 rounded">Send</button>
          </div>
        </div>
      )}
    </>
  );
}
