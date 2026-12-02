import React, { useState, useRef, useEffect, useCallback } from "react";
import API from "../api";

const SYSTEM_PROMPT = `You are Dr. AI, a friendly and knowledgeable AI health assistant for a Hospital Management System.`;

const QUICK_QUESTIONS = [
  { icon: "📅", text: "How to book appointment?" },
  { icon: "🤒", text: "I have fever and cold" },
  { icon: "💊", text: "View my prescriptions" },
  { icon: "❤️", text: "Symptoms of heart attack" },
  { icon: "🧠", text: "I have severe headache" },
  { icon: "💰", text: "How does billing work?" },
  { icon: "🩺", text: "Which doctor for back pain?" },
  { icon: "😰", text: "I feel anxious and stressed" },
  { icon: "🍬", text: "What is diabetes?" },
  { icon: "🫁", text: "Breathing difficulty help" },
  { icon: "👁️", text: "Eye pain and blurred vision" },
  { icon: "🦴", text: "Joint pain and swelling" },
];

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "👋 Hello! I'm **Dr. AI**, your personal health assistant.\n\nI can help you with:\n• 🏥 Navigating the hospital system\n• 🩺 Disease symptoms & treatments\n• 💊 Medicine & health advice\n• 👨⚕️ Finding the right specialist\n• 🚨 Emergency guidance\n\n🌍 You can chat in **any language** — I'll reply in yours!\n\nHow can I assist you today?",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [agentMood, setAgentMood] = useState("idle"); // idle | thinking | speaking | listening
  // conversationHistory keeps track of messages for Groq context
  const [conversationHistory, setConversationHistory] = useState([]);
  const bottomRef = useRef();
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Render **bold** markdown and newlines
  const formatText = (text) => {
    return text.split("\n").map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      return <span key={i} dangerouslySetInnerHTML={{ __html: bold }} style={{ display: "block" }} />;
    });
  };

  // Text-to-Speech
  const speak = useCallback((text) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    const clean = text.replace(/[*•#]/g, "").replace(/\n/g, " ");
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 0.95;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    const voices = synthRef.current.getVoices();
    const preferred = voices.find(
      (v) => v.name.includes("Google") || v.name.includes("Female") || v.lang === "en-US"
    );
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => { setSpeaking(true); setAgentMood("speaking"); };
    utterance.onend = () => { setSpeaking(false); setAgentMood("idle"); };
    synthRef.current.speak(utterance);
  }, []);

  const stopSpeaking = () => {
    synthRef.current?.cancel();
    setSpeaking(false);
    setAgentMood("idle");
  };

  // Speech-to-Text
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input not supported in this browser. Please use Chrome.");
      return;
    }
    stopSpeaking();
    const recognition = new SpeechRecognition();
    recognition.lang = ""; // auto-detect language
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onstart = () => { setListening(true); setAgentMood("listening"); };
    recognition.onresult = (e) => {
      const transcript = Array.from(e.results).map((r) => r[0].transcript).join("");
      setInput(transcript);
    };
    recognition.onend = () => { setListening(false); setAgentMood("idle"); };
    recognition.onerror = () => { setListening(false); setAgentMood("idle"); };
    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setAgentMood("idle");
  };

  // Send message to Groq via our backend /api/chat
  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    stopSpeaking();

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [...prev, { role: "user", text: userText, time }]);
    setLoading(true);
    setAgentMood("thinking");

    // Build updated history to send (user message appended)
    const updatedHistory = [...conversationHistory, { role: "user", content: userText }];

    try {
      const { data } = await API.post("/chat", {
        message: userText,
        history: conversationHistory, // send history BEFORE this message
      });

      const reply = data.reply || "Sorry, I couldn't get a response. Please try again.";
      const botTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      setMessages((prev) => [...prev, { role: "bot", text: reply, time: botTime }]);

      // Save both turns to history for next request
      setConversationHistory([
        ...updatedHistory,
        { role: "assistant", content: reply },
      ]);

      speak(reply);
    } catch (err) {
      const errMsg = err.response?.data?.message || "⚠️ Connection error. Please check your internet and try again.";
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: errMsg, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
      ]);
      setAgentMood("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    stopSpeaking();
    setConversationHistory([]);
    setMessages([{
      role: "bot",
      text: "👋 Chat cleared! How can I help you?",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }]);
  };

  const agentEmoji = { idle: "🤖", thinking: "🤔", speaking: "🗣️", listening: "👂" };

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button className="chatbot-fab" onClick={() => setOpen(true)} title="AI Health Assistant">
          <span className="chatbot-fab-icon">🤖</span>
          <span className="chatbot-fab-label">Dr. AI</span>
          <span className="chatbot-fab-ping"></span>
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className={`chatbot-window ${fullscreen ? "chatbot-fullscreen" : ""}`}>

          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className={`chatbot-agent-avatar ${agentMood}`}>
                <span className="agent-emoji">{agentEmoji[agentMood]}</span>
                {agentMood === "thinking" && <div className="agent-pulse"></div>}
                {agentMood === "speaking" && <div className="agent-wave"><span /><span /><span /><span /></div>}
                {agentMood === "listening" && <div className="agent-listen-ring"></div>}
              </div>
              <div>
                <div className="chatbot-title">Dr. AI — Powered by Groq</div>
                <div className="chatbot-status">
                  {agentMood === "idle" && "● Online & Ready"}
                  {agentMood === "thinking" && "⏳ Thinking..."}
                  {agentMood === "speaking" && "🔊 Speaking..."}
                  {agentMood === "listening" && "🎤 Listening..."}
                </div>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button className="chatbot-icon-btn" onClick={clearChat} title="Clear chat">🗑️</button>
              <button className="chatbot-icon-btn" onClick={() => setFullscreen(!fullscreen)} title={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
                {fullscreen ? "⊡" : "⛶"}
              </button>
              <button className="chatbot-icon-btn chatbot-close-btn" onClick={() => { setOpen(false); stopSpeaking(); }}>✕</button>
            </div>
          </div>

          {/* Agent Banner (fullscreen only) */}
          {fullscreen && (
            <div className="chatbot-agent-banner">
              <div className={`chatbot-agent-big ${agentMood}`}>
                <div className="agent-big-circle">
                  <span>{agentEmoji[agentMood]}</span>
                  {agentMood === "speaking" && (
                    <div className="agent-big-wave"><span /><span /><span /><span /><span /></div>
                  )}
                  {agentMood === "listening" && <div className="agent-big-ring"></div>}
                  {agentMood === "thinking" && <div className="agent-big-dots"><span /><span /><span /></div>}
                </div>
                <div className="agent-big-name">Dr. AI</div>
                <div className="agent-big-status">
                  {agentMood === "idle" && "Ready to help you"}
                  {agentMood === "thinking" && "Analyzing your question..."}
                  {agentMood === "speaking" && "Speaking response..."}
                  {agentMood === "listening" && "Listening to you..."}
                </div>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot-msg ${msg.role}`}>
                {msg.role === "bot" && (
                  <div className="chatbot-msg-avatar-wrap">
                    <div className="chatbot-msg-avatar">🤖</div>
                  </div>
                )}
                <div className="chatbot-msg-content">
                  <div className="chatbot-msg-bubble">{formatText(msg.text)}</div>
                  <div className="chatbot-msg-meta">
                    <span className="chatbot-msg-time">{msg.time}</span>
                    {msg.role === "bot" && (
                      <button className="chatbot-speak-btn" onClick={() => speak(msg.text)} title="Read aloud">🔊</button>
                    )}
                  </div>
                </div>
                {msg.role === "user" && <div className="chatbot-msg-avatar user-avatar">👤</div>}
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="chatbot-msg bot">
                <div className="chatbot-msg-avatar-wrap">
                  <div className="chatbot-msg-avatar">🤖</div>
                </div>
                <div className="chatbot-msg-content">
                  <div className="chatbot-msg-bubble chatbot-typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Questions */}
          <div className="chatbot-quick">
            <div className="chatbot-quick-label">💡 Quick Questions</div>
            <div className="chatbot-quick-scroll">
              {QUICK_QUESTIONS.map((q) => (
                <button key={q.text} className="chatbot-quick-btn" onClick={() => sendMessage(q.text)}>
                  {q.icon} {q.text}
                </button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="chatbot-input-area">
            {speaking && (
              <button className="chatbot-stop-speak" onClick={stopSpeaking} title="Stop speaking">
                🔇 Stop
              </button>
            )}
            <div className="chatbot-input-row">
              <textarea
                className="chatbot-input"
                placeholder={listening ? "🎤 Listening... speak now" : "Ask about symptoms, diseases, or system help..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                rows={1}
              />
              <button
                className={`chatbot-voice-btn ${listening ? "listening" : ""}`}
                onClick={listening ? stopListening : startListening}
                title={listening ? "Stop listening" : "Voice input"}
              >
                {listening ? "⏹" : "🎤"}
              </button>
              <button
                className="chatbot-send"
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
              >
                ➤
              </button>
            </div>
          </div>

          <div className="chatbot-disclaimer">
            ⚡ Powered by <strong>Groq</strong> · ⚠️ Emergency? Call <strong>112</strong>. AI ≠ medical diagnosis.
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
