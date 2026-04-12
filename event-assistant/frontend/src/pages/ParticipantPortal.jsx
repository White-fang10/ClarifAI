import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Building, Bot, FileText, User, Send } from 'lucide-react';
import { queryAssistant, getEventInfo } from '../services/api';

const DEFAULT_SUGGESTIONS = [
    'What are the submission guidelines?',
    'What is the event schedule?',
    'Who can I contact for help?',
    'What are the judging criteria?',
];

export default function ParticipantPortal() {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [eventInfo, setEventInfo] = useState(null);
    const [infoLoading, setInfoLoading] = useState(true);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    // Fetch event info on mount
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

        const userMsg = { role: 'user', content: q };
        setMessages(prev => [...prev, userMsg]);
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
        <div style={{ maxWidth: '820px', margin: '0 auto', padding: '2rem 2rem 0', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>

            {/* Header with event branding */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '1.25rem', flexShrink: 0 }}>
                <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg,#6378ff,#818cf8)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(99,120,255,0.35)', flexShrink: 0 }}><MessageSquare size={20} color="#fff" /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <h1 style={{ fontSize: '1.4rem', margin: '0 0 2px' }}>
                            {infoLoading ? 'Event Assistant Chat' : `${eventName} Assistant`}
                        </h1>
                        {!infoLoading && eventInfo?.has_data && (
                            <span style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '999px', padding: '2px 10px', fontSize: '0.72rem', color: '#4ade80', fontWeight: '600', letterSpacing: '0.03em' }}>
                                LIVE
                            </span>
                        )}
                    </div>
                    {!infoLoading && orgName && (
                        <p style={{ color: '#818cf8', margin: '0 0 2px', fontSize: '0.83rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Building size={14} /> {orgName}
                        </p>
                    )}
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.78rem' }}>
                        Ask anything about rules, schedule, or guidelines — powered by Endee semantic search
                    </p>
                </div>
            </div>

            {/* Chat window */}
            <div style={{
                flexGrow: 1,
                overflowY: 'auto',
                background: '#0a0e1a',
                border: '1px solid rgba(99,120,255,0.15)',
                borderRadius: '16px',
                padding: '1.5rem',
                marginBottom: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
            }}>
                {messages.length === 0 ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem 0' }} className="animate-fade-in">
                        <div style={{ width: '64px', height: '64px', background: 'linear-gradient(135deg,rgba(99,120,255,0.2),rgba(129,140,248,0.1))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', border: '1px solid rgba(99,120,255,0.2)' }}><Bot size={36} color="#818cf8" /></div>
                        
                        {infoLoading ? (
                            <>
                                <div style={{ width: '180px', height: '22px', borderRadius: '6px', background: 'rgba(99,120,255,0.12)', marginBottom: '10px', animation: 'pulse-glow 1.4s ease infinite' }} />
                                <div style={{ width: '280px', height: '14px', borderRadius: '6px', background: 'rgba(99,120,255,0.07)', marginBottom: '6px', animation: 'pulse-glow 1.4s ease 0.1s infinite' }} />
                                <div style={{ width: '230px', height: '14px', borderRadius: '6px', background: 'rgba(99,120,255,0.07)', marginBottom: '1.75rem', animation: 'pulse-glow 1.4s ease 0.2s infinite' }} />
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                    {[120, 160, 110, 140].map((w, i) => (
                                        <div key={i} style={{ width: `${w}px`, height: '32px', borderRadius: '999px', background: 'rgba(99,120,255,0.1)', animation: `pulse-glow 1.4s ease ${i * 0.1}s infinite` }} />
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <h3 style={{ color: '#c7d2fe', marginBottom: '0.25rem', fontWeight: '600', fontSize: '1.05rem' }}>
                                    Ask about {eventName}
                                </h3>
                                {orgName && (
                                    <p style={{ color: '#818cf8', margin: '0 0 0.5rem', fontSize: '0.82rem', fontWeight: '500' }}>
                                        Hosted by {orgName}
                                    </p>
                                )}
                                <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '1.75rem', maxWidth: '400px', lineHeight: '1.6' }}>
                                    {eventInfo?.has_data
                                        ? `I have indexed the event documents. Ask me anything specific about ${eventName}.`
                                        : 'I can answer questions about event rules, schedules, prizes, and more — based on documents uploaded by your coordinator.'}
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', maxWidth: '540px' }}>
                                    {suggestions.map((s, i) => (
                                        <button key={i} onClick={() => send(s)}
                                            style={{ background: 'rgba(99,120,255,0.08)', border: '1px solid rgba(99,120,255,0.2)', borderRadius: '999px', padding: '0.45rem 1rem', fontSize: '0.82rem', color: '#818cf8', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', fontWeight: '500' }}
                                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,120,255,0.15)'; e.currentTarget.style.borderColor = 'rgba(99,120,255,0.4)'; e.currentTarget.style.color = '#a5b4fc'; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,120,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(99,120,255,0.2)'; e.currentTarget.style.color = '#818cf8'; }}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    messages.map((m, idx) => (
                        <div key={idx} className="animate-fade-in" style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', gap: '10px', alignItems: 'flex-start' }}>
                            {m.role === 'assistant' && (
                                <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg,#6378ff,#818cf8)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}><Bot size={18} color="#fff" /></div>
                            )}
                            <div style={{ maxWidth: '75%' }}>
                                <div style={{
                                    padding: '0.85rem 1.1rem',
                                    borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
                                    background: m.role === 'user'
                                        ? 'linear-gradient(135deg,#6378ff,#818cf8)'
                                        : '#141929',
                                    border: m.role === 'assistant' ? '1px solid rgba(99,120,255,0.15)' : 'none',
                                    color: '#e2e8f0',
                                    fontSize: '0.92rem',
                                    lineHeight: '1.65',
                                    whiteSpace: 'pre-wrap',
                                }}>
                                    {m.content}
                                </div>

                                {m.role === 'assistant' && m.confidence && (
                                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                                        <span className={isHigh(m.confidence) ? 'badge badge-success' : 'badge badge-warning'}>
                                            {isHigh(m.confidence) ? '✓' : '⚠'} {m.confidence}
                                        </span>
                                        {m.sources && m.sources.length > 0 && m.sources.map((src, si) => (
                                            <span key={si} style={{ background: 'rgba(99,120,255,0.08)', border: '1px solid rgba(99,120,255,0.2)', borderRadius: '999px', padding: '2px 10px', fontSize: '0.73rem', color: '#818cf8', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <FileText size={12} /> {src}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {m.role === 'user' && (
                                <div style={{ width: '32px', height: '32px', background: '#1e293b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px', border: '1px solid rgba(99,120,255,0.15)' }}><User size={16} color="#94a3b8" /></div>
                            )}
                        </div>
                    ))
                )}

                {loading && (
                    <div className="animate-fade-in" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg,#6378ff,#818cf8)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Bot size={18} color="#fff" /></div>
                        <div style={{ padding: '0.85rem 1.25rem', background: '#141929', border: '1px solid rgba(99,120,255,0.15)', borderRadius: '4px 16px 16px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {[0,1,2].map(i => (
                                <div key={i} style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#6378ff', opacity: 0.7, animation: `pulse-glow 1.2s ease ${i * 0.2}s infinite` }} />
                            ))}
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
                    style={{ flexGrow: 1, padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid rgba(99,120,255,0.2)', background: '#0f1628', color: '#e2e8f0', fontSize: '0.93rem' }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#6378ff'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,120,255,0.15)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = 'rgba(99,120,255,0.2)'; e.currentTarget.style.boxShadow = 'none'; }}
                />
                <button type="submit" disabled={loading || !query.trim()} className="btn btn-primary" style={{ padding: '0.85rem 1.5rem', flexShrink: 0 }}>
                    {loading ? <div className="spinner" /> : <Send size={18} />}
                </button>
            </form>
        </div>
    );
}
