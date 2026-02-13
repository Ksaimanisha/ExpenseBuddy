import { useState, useRef, useEffect } from 'react';
import { chatAPI } from '../services/api';
import { useStore } from '../store/useStore';
import './Chat.css';

const SUGGESTIONS = [
    'How much did I spend on food this month?',
    'Can I afford a ₹500 movie today?',
    'Compare this month to last month',
    'Which category should I reduce?',
    'Analyze my spending',
];

export default function Chat() {
    const { chatMessages, addChatMessage } = useStore();
    const [isListening, setIsListening] = useState(false);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    useEffect(() => {
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-IN'; // Default to Indian English

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setInput(transcript);
                sendMessage(transcript);
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert('Speech recognition is not supported in this browser.');
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
        } else {
            setInput('');
            recognitionRef.current.start();
            setIsListening(true);
        }
    };

    const sendMessage = async (text?: string) => {
        const question = text || input.trim();
        if (!question) return;

        addChatMessage({
            id: Date.now().toString(),
            type: 'user',
            text: question,
            timestamp: new Date(),
        });
        setInput('');
        setLoading(true);

        try {
            const res = await chatAPI.send(question);
            // Handle action metadata if present
            if (res.data.action === 'EXPENSE_ADDED' || res.data.action === 'EXPENSE_DELETED') {
                // In a real app, we might trigger a global state refresh here
                // For now, the text response confirms the action
            }

            addChatMessage({
                id: (Date.now() + 1).toString(),
                type: 'assistant',
                text: res.data.response,
                timestamp: new Date(),
            });
        } catch (err) {
            addChatMessage({
                id: (Date.now() + 1).toString(),
                type: 'assistant',
                text: "Sorry, I couldn't process that. Please try again.",
                timestamp: new Date(),
            });
        } finally { setLoading(false); }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="chat-page">
            <div className="chat-header">
                <h1>🤖 AI Expense Assistant</h1>
                <p>Ask questions about your expenses in plain English</p>
            </div>

            <div className="chat-body">
                {chatMessages.length === 0 ? (
                    <div className="chat-welcome">
                        <div className="chat-welcome-icon animate-float">🤖</div>
                        <h2>Hi there! I'm your AI Expense Assistant</h2>
                        <p>I can help you add expenses, analyze spending, and check budgets. Try utilizing accurate voice commands:</p>
                        <div className="chat-suggestions">
                            {SUGGESTIONS.map((s, i) => (
                                <button key={i} className="suggestion-chip" onClick={() => sendMessage(s)}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="chat-messages">
                        {chatMessages.map((msg) => (
                            <div key={msg.id} className={`chat-bubble ${msg.type === 'user' ? 'chat-user' : 'chat-assistant'}`}>
                                {msg.type === 'assistant' && <span className="chat-avatar">🤖</span>}
                                <div className="chat-text">
                                    {msg.text.split('\n').map((line, i) => (
                                        <p key={i} dangerouslySetInnerHTML={{
                                            __html: line
                                                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                                .replace(/• /g, '&bull; ')
                                        }} />
                                    ))}
                                </div>
                                {msg.type === 'user' && <span className="chat-avatar chat-avatar-user">👤</span>}
                            </div>
                        ))}
                        {loading && (
                            <div className="chat-bubble chat-assistant">
                                <span className="chat-avatar">🤖</span>
                                <div className="chat-typing">
                                    <span /><span /><span />
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                )}
            </div>

            <div className="chat-input-area">
                {chatMessages.length > 0 && (
                    <div className="chat-quick-suggestions">
                        {SUGGESTIONS.slice(0, 3).map((s, i) => (
                            <button key={i} className="suggestion-chip-sm" onClick={() => sendMessage(s)}>{s}</button>
                        ))}
                    </div>
                )}
                <div className="chat-input-box">
                    <button
                        className={`btn btn-icon ${isListening ? 'listening-pulse' : ''}`}
                        onClick={toggleListening}
                        title="Voice Input"
                        style={{ marginRight: '0.5rem', fontSize: '1.2rem' }}
                    >
                        {isListening ? '🛑' : '🎙️'}
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={isListening ? "Listening..." : "Ask about your expenses..."}
                        disabled={loading}
                    />
                    <button className="btn btn-primary" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
                        {loading ? <span className="spinner" /> : '↑'}
                    </button>
                </div>
            </div>
        </div>
    );
}
