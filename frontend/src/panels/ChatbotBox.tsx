import React, { useState, useEffect, useRef } from 'react';
import TherapistRecommendations from './TherapistRecommendations';

const SUGGEST_ENDPOINT = '/api/suggest-therapist';

function TypingIndicator() {
  return (
    <div className="flex space-x-1 mt-2">
      <span className="animate-bounce">.</span>
      <span className="animate-bounce delay-75">.</span>
      <span className="animate-bounce delay-150">.</span>
    </div>
  );
}

export default function ChatbotBox({ userId }: { userId: string }) {
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [therapists, setTherapists] = useState<any[]>([]);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages([...messages, { sender: 'user', text: input }]);
    setInput('');
    setIsTyping(true);
    // Simulate bot response
    setTimeout(async () => {
      const botReply = { sender: 'bot', text: 'Thank you for sharing. 😊' };
      setMessages(msgs => [...msgs, botReply]);
      setIsTyping(false);
      // After 5 user messages, fetch therapist suggestions
      const userMsgs = [...messages, { sender: 'user', text: input }].filter(m => m.sender === 'user');
      if (userMsgs.length === 5) {
        const res = await fetch(SUGGEST_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, messages: userMsgs.map(m => m.text) })
        });
        if (res.ok) {
          const data = await res.json();
          setTherapists(data);
        }
      }
    }, 1200);
  };

  return (
    <div
      className="fixed bottom-4 right-4 w-80"
      style={{
        background: 'linear-gradient(135deg, #B8E0D2 0%, #BFD7ED 100%)',
        borderRadius: '1.25rem',
        boxShadow: '0 8px 32px 0 rgba(33,150,243,0.18)',
        padding: '1rem',
        border: '2px solid #81C784',
        zIndex: 1000,
      }}
    >
      <div className="overflow-y-auto h-64" ref={chatRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`my-2 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`px-4 py-2 rounded-2xl max-w-xs whitespace-pre-line shadow-md transition-all duration-200 ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-accentBlue to-accentGreen text-white'
                  : 'bg-white text-blue-900 border border-blue-100'
              }`}
              style={{
                fontWeight: 500,
                fontSize: 15,
                boxShadow: msg.sender === 'user' ? '0 2px 8px #2196F344' : '0 1px 4px #B8E0D244',
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && <TypingIndicator />}
        {therapists.length > 0 && <TherapistRecommendations therapists={therapists} />}
      </div>
      <div className="flex mt-2">
        <input
          className="flex-1 rounded-2xl border border-accentBlue px-3 py-2 focus:outline-none focus:ring bg-white text-blue-900"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
        />
        <button
          className="ml-2 bg-gradient-to-r from-accentBlue to-accentGreen text-white rounded-2xl px-4 py-2 shadow hover:from-accentGreen hover:to-accentBlue transition font-bold"
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  );
} 