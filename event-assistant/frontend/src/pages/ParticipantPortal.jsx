import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Building, Bot, FileText, User, Send } from 'lucide-react';
import { queryAssistant, getEventInfo } from '../services/api';

const DEFAULT_SUGGESTIONS = [
    'What are the submission guidelines?',
    'What is the event schedule?',
    'Who can I contact for help?',
    'What are the judging criteria?',
];

/* ── Neumorphic chat bubble ── */
function ChatBubble({ msg, isHigh }) {
    const isUser = msg.role === 'user';
    return (
        <div
            className="animate-fade-in"
            style={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                gap: '10px',
                alignItems: 'flex-start',
            }}
        >
            {/* Bot avatar */}
            {!isUser && (
                <div
                    style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #6366F1, #818CF8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: '2px',
                        boxShadow: '4px 4px 10px rgba(99,102,241,0.3), -2px -2px 6px rgba(255,255,255,0.9)',
                    }}
                >
                    <Bot size={18} color="#fff" />
                </div>
            )}

            <div style={{ maxWidth: '75%' }}>
                <div
                    style={{
                        padding: '0.85rem 1.15rem',
                        borderRadius: isUser ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
                        background: isUser
                            ? 'linear-gradient(135deg, #6366F1, #818CF8)'
                            : '#FFFFFF',
                        boxShadow: isUser
                            ? '4px 6px 16px rgba(99,102,241,0.35), -2px -2px 6px rgba(255,255,255,0.5)'
                            : '5px 5px 14px rgba(163,177,198,0.45), -5px -5px 14px rgba(255,255,255,0.95)',
                        color: isUser ? '#fff' : '#111827',
                        fontSize: '0.91rem',
                        lineHeight: '1.65',
                        whiteSpace: 'pre-wrap',
                        border: isUser ? 'none' : '1px solid #E5E7EB',
                    }}
                >
                    {msg.content}
                </div>

                {/* Confidence / sources */}
                {!isUser && msg.confidence && (
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                        <span className={isHigh(msg.confidence) ? 'badge badge-success' : 'badge badge-warning'}>
                            {isHigh(msg.confidence) ? '✓' : '⚠'} {msg.confidence}
                        </span>
                        {msg.sources?.map((src, si) => (
                            <span
                                key={si}
                                style={{
                                    background: 'rgba(99,102,241,0.08)',
                                    border: '1px solid rgba(99,102,241,0.2)',
                                    borderRadius: '999px',
                                    padding: '2px 10px',
                                    fontSize: '0.73rem',
                                    color: '#6366F1',
                                    fontWeight: '500',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                }}
                            >
                                <FileText size={11} /> {src}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* User avatar */}
            {isUser && (
                <div
                    style={{
                        width: '34px',
                        height: '34px',
                        background: '#F3F4F6',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: '2px',
                        boxShadow: '4px 4px 10px rgba(163,177,198,0.45), -4px -4px 10px rgba(255,255,255,0.9)',
                        border: '1px solid #E5E7EB',
                    }}
                >
                    <User size={16} color="#6B7280" />
                </div>
            )}
        </div>
    );
}

export default function ParticipantPortal() {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [eventInfo, setEventInfo] = useState(null);
    const [infoLoading, setInfoLoading] = useState(true);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        const fetchInfo = async () => {
            try {
                setInfoLoading(true);
                const info = await getEventInfo();
                setEventInfo(info);
            } catch {
                setEventInfo({ event_name: 'Event Assistant', org_name: '', suggested_questions: DEFAULT_SUGGESTIONS, has_data: false });
            } finally {
                setInfoLoading(false);
            }
        };
        fetchInfo();
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const send = async (text) => {
        const q = text || query;
        if (!q.trim() || loading) return;

        setMessages(prev => [...prev, { role: 'user', content: q }]);
        setQuery('');
        setLoading(true);

        try {
            const result = await queryAssistant(q);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: result.answer,
                confidence: result.confidence,
                sources: result.sources,
            }]);
        } catch {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Could not reach the event assistant. Please make sure the backend is running.',
                confidence: null,
            }]);
        } finally {
            setLoading(false);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    };

    const handleSubmit = (e) => { e.preventDefault(); send(); };
    const isHigh = (conf) => conf && !conf.toLowerCase().includes('low');
    const suggestions = eventInfo?.suggested_questions || DEFAULT_SUGGESTIONS;
    const eventName = eventInfo?.event_name || 'Event Assistant';
    const orgName = eventInfo?.org_name || '';

    return (
        <div
            style={{
                maxWidth: '840px',
                margin: '0 auto',
                padding: '2rem 2rem 0',
                height: 'calc(100vh - 64px)',
                display: 'flex',
                flexDirection: 'column',
            }}
            className="animate-fade-in"
        >
            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    marginBottom: '1.5rem',
                    flexShrink: 0,
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '1rem 1.25rem',
                    boxShadow: '6px 6px 16px rgba(163,177,198,0.4), -6px -6px 16px rgba(255,255,255,0.95)',
                    border: '1px solid #E5E7EB',
                }}
            >
                <div
                    style={{
                        width: '44px',
                        height: '44px',
                        background: 'linear-gradient(135deg, #6366F1, #818CF8)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '4px 4px 10px rgba(99,102,241,0.35), -2px -2px 6px rgba(255,255,255,0.8)',
                        flexShrink: 0,
                    }}
                >
                    <MessageSquare size={20} color="#fff" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <h1 style={{ fontSize: '1.25rem', margin: '0 0 2px', color: '#111827' }}>
                            {infoLoading ? 'Event Assistant Chat' : `${eventName} Assistant`}
                        </h1>
                        {!infoLoading && eventInfo?.has_data && (
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    background: 'rgba(16,185,129,0.1)',
                                    border: '1px solid rgba(16,185,129,0.3)',
                                    borderRadius: '999px',
                                    padding: '2px 10px',
                                    fontSize: '0.71rem',
                                    color: '#10B981',
                                    fontWeight: '700',
                                    letterSpacing: '0.06em',
                                }}
                            >
                                <span className="live-dot" style={{ width: '5px', height: '5px' }} />
                                LIVE
                            </span>
                        )}
                    </div>
                    {!infoLoading && orgName && (
                        <p style={{ color: '#6366F1', margin: '0 0 2px', fontSize: '0.82rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Building size={13} /> {orgName}
                        </p>
                    )}
                    <p style={{ color: '#9CA3AF', margin: 0, fontSize: '0.78rem' }}>
                        Ask anything about rules, schedule, or guidelines
                    </p>
                </div>
            </div>

            {/* Chat window */}
            <div
                style={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    background: '#F3F4F6',
                    borderRadius: '20px',
                    padding: '1.5rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                    boxShadow: 'inset 5px 5px 14px rgba(163,177,198,0.5), inset -5px -5px 14px rgba(255,255,255,0.9)',
                    border: '1px solid #E5E7EB',
                }}
            >
                {messages.length === 0 ? (
                    <div
                        style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem 0' }}
                        className="animate-fade-in"
                    >
                        <div
                            style={{
                                width: '72px',
                                height: '72px',
                                background: '#FFFFFF',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '1.5rem',
                                boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
                                border: '1px solid rgba(99,102,241,0.15)',
                                animation: 'float 3s ease infinite',
                            }}
                        >
                            <Bot size={34} color="#6366F1" />
                        </div>

                        {infoLoading ? (
                            <>
                                <div className="skeleton" style={{ width: '180px', height: '20px', marginBottom: '10px' }} />
                                <div className="skeleton" style={{ width: '280px', height: '14px', marginBottom: '6px' }} />
                                <div className="skeleton" style={{ width: '230px', height: '14px', marginBottom: '1.75rem' }} />
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                    {[120, 160, 110, 140].map((w, i) => (
                                        <div key={i} className="skeleton" style={{ width: `${w}px`, height: '32px', borderRadius: '999px' }} />
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <h3 style={{ color: '#111827', marginBottom: '0.3rem', fontWeight: '700', fontSize: '1.05rem' }}>
                                    Ask about {eventName}
                                </h3>
                                {orgName && (
                                    <p style={{ color: '#6366F1', margin: '0 0 0.5rem', fontSize: '0.82rem', fontWeight: '600' }}>
                                        Hosted by {orgName}
                                    </p>
                                )}
                                <p style={{ color: '#9CA3AF', fontSize: '0.86rem', marginBottom: '1.75rem', maxWidth: '400px', lineHeight: '1.6' }}>
                                    {eventInfo?.has_data
                                        ? `I have indexed the event documents. Ask me anything specific about ${eventName}.`
                                        : 'I can answer questions about event rules, schedules, prizes, and more.'}
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', maxWidth: '540px' }}>
                                    {suggestions.map((s, i) => (
                                        <button
                                            key={i}
                                            onClick={() => send(s)}
                                            style={{
                                                background: '#FFFFFF',
                                                border: '1.5px solid #E5E7EB',
                                                borderRadius: '999px',
                                                padding: '0.45rem 1rem',
                                                fontSize: '0.82rem',
                                                color: '#6366F1',
                                                cursor: 'pointer',
                                                fontFamily: 'inherit',
                                                fontWeight: '500',
                                                transition: 'all 0.2s',
                                                boxShadow: '3px 3px 8px rgba(163,177,198,0.4), -3px -3px 8px rgba(255,255,255,0.9)',
                                            }}
                                            onMouseEnter={e => {
                                                e.currentTarget.style.background = 'linear-gradient(135deg, #6366F1, #818CF8)';
                                                e.currentTarget.style.color = '#fff';
                                                e.currentTarget.style.borderColor = '#6366F1';
                                            }}
                                            onMouseLeave={e => {
                                                e.currentTarget.style.background = '#FFFFFF';
                                                e.currentTarget.style.color = '#6366F1';
                                                e.currentTarget.style.borderColor = '#E5E7EB';
                                            }}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    messages.map((m, idx) => <ChatBubble key={idx} msg={m} isHigh={isHigh} />)
                )}

                {/* Typing indicator */}
                {loading && (
                    <div className="animate-fade-in" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <div
                            style={{
                                width: '34px',
                                height: '34px',
                                background: 'linear-gradient(135deg, #6366F1, #818CF8)',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                boxShadow: '4px 4px 10px rgba(99,102,241,0.3)',
                            }}
                        >
                            <Bot size={18} color="#fff" />
                        </div>
                        <div
                            style={{
                                padding: '0.85rem 1.25rem',
                                background: '#FFFFFF',
                                border: '1px solid #E5E7EB',
                                borderRadius: '4px 16px 16px 16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                boxShadow: '5px 5px 14px rgba(163,177,198,0.45), -5px -5px 14px rgba(255,255,255,0.95)',
                            }}
                        >
                            <span className="typing-dot" />
                            <span className="typing-dot" />
                            <span className="typing-dot" />
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', paddingBottom: '1.5rem', flexShrink: 0 }}>
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={eventInfo?.has_data ? `Ask about ${eventName}...` : 'Ask about rules, deadlines, schedule...'}
                    disabled={loading}
                    style={{
                        flexGrow: 1,
                        padding: '0.85rem 1.15rem',
                        borderRadius: '12px',
                        border: '1.5px solid #E5E7EB',
                        background: '#F9FAFB',
                        color: '#111827',
                        fontSize: '0.93rem',
                        boxShadow: 'inset 4px 4px 10px rgba(163,177,198,0.45), inset -4px -4px 10px rgba(255,255,255,0.9)',
                    }}
                    onFocus={e => {
                        e.currentTarget.style.borderColor = '#6366F1';
                        e.currentTarget.style.boxShadow = 'inset 4px 4px 10px rgba(163,177,198,0.45), inset -4px -4px 10px rgba(255,255,255,0.9), 0 0 0 3px rgba(99,102,241,0.12)';
                    }}
                    onBlur={e => {
                        e.currentTarget.style.borderColor = '#E5E7EB';
                        e.currentTarget.style.boxShadow = 'inset 4px 4px 10px rgba(163,177,198,0.45), inset -4px -4px 10px rgba(255,255,255,0.9)';
                    }}
                />
                <button
                    type="submit"
                    disabled={loading || !query.trim()}
                    className="btn btn-primary"
                    style={{ padding: '0.85rem 1.4rem', flexShrink: 0, borderRadius: '12px' }}
                >
                    {loading ? <div className="spinner" /> : <Send size={18} />}
                </button>
            </form>
        </div>
    );
}
