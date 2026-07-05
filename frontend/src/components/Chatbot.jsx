import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import './Chatbot.css';
import MarkdownIt from 'markdown-it';

const md = new MarkdownIt();

const Chatbot = () => {
    const { user } = useContext(AuthContext);
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'model', text: 'Hello! I am ScholarSphere AI. How can I help you with your studies today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const location = useLocation();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    // Only students with purchased courses can see this chatbot
    if (!user || user.role !== 'student' || !user.purchasedCourses || user.purchasedCourses.length === 0) {
        return null;
    }

    // Hide the chatbot during an active exam
    if (location.pathname.startsWith('/take-exam')) {
        return null;
    }

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: userMessage.text,
                    chatHistory: messages.slice(1) // Avoid sending the initial greeting as history
                })
            });

            const data = await res.json();
            
            if (res.ok && data.success) {
                setMessages(prev => [...prev, { role: 'model', text: data.reply }]);
            } else {
                setMessages(prev => [...prev, { role: 'model', text: data.message || 'Sorry, I encountered an error. Please try again later.' }]);
            }

        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: 'model', text: 'Connection failed. Please check your internet connection or try again later.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chatbot-wrapper">
            {!isOpen && (
                <button className="chatbot-toggle-btn" onClick={() => setIsOpen(true)}>
                    <i className="ph ph-chat-teardrop-text"></i>
                </button>
            )}

            {isOpen && (
                <div className="chatbot-container glass-effect">
                    <div className="chatbot-header">
                        <div className="chatbot-title">
                            <i className="ph-fill ph-robot"></i>
                            <div>
                                <h4>ScholarSphere AI</h4>
                                <span>Online</span>
                            </div>
                        </div>
                        <button className="close-chat-btn" onClick={() => setIsOpen(false)}>
                            <i className="ph ph-x"></i>
                        </button>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-message ${msg.role}`}>
                                {msg.role === 'model' && (
                                    <div className="message-avatar">
                                        <i className="ph-fill ph-robot"></i>
                                    </div>
                                )}
                                <div 
                                    className="message-bubble" 
                                    dangerouslySetInnerHTML={{ __html: md.render(msg.text) }} 
                                />
                            </div>
                        ))}
                        {isLoading && (
                            <div className="chat-message model">
                                <div className="message-avatar">
                                    <i className="ph-fill ph-robot"></i>
                                </div>
                                <div className="message-bubble typing-indicator">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chatbot-input-area" onSubmit={handleSendMessage}>
                        <input
                            type="text"
                            placeholder="Type a message..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={isLoading}
                        />
                        <button type="submit" disabled={isLoading || !input.trim()}>
                            <i className="ph-fill ph-paper-plane-right"></i>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Chatbot;
