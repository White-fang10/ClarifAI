import React, { useState, useRef } from 'react';
import { uploadDocument } from '../services/api';

export default function CoordinatorPortal() {
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState('idle'); // idle | uploading | success | error
    const [message, setMessage] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        setStatus('uploading');
        setMessage('');
        try {
            const result = await uploadDocument(file);
            setStatus('success');
            setMessage(`Successfully indexed ${result.chunks_indexed} chunks from "${result.filename}" into Endee.`);
            setFile(null);
        } catch (error) {
            setStatus('error');
            setMessage(error.response?.data?.detail || 'Failed to process document. Is the backend running?');
        }
    };

    const ext = file ? file.name.split('.').pop().toUpperCase() : null;
    const extColors = { PDF: '#ef4444', DOCX: '#3b82f6', TXT: '#22c55e' };

    return (
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '3rem 2rem' }} className="animate-fade-in">

            {/* Header */}
            <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.75rem' }}>
                    <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg,#6378ff,#818cf8)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', boxShadow: '0 0 20px rgba(99,120,255,0.35)' }}>📡</div>
                    <h1 style={{ fontSize: '1.6rem', margin: 0 }}>Coordinator Portal</h1>
                </div>
                <p style={{ color: '#64748b', lineHeight: '1.6', margin: 0 }}>
                    Upload event rulebooks, schedules, or guidelines. The system will chunk, embed, and index them into the <strong style={{ color: '#818cf8' }}>Endee Vector Database</strong> for semantic search.
                </p>
            </div>

            {/* Dropzone */}
            <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{
                    border: `2px dashed ${dragOver ? '#6378ff' : 'rgba(99,120,255,0.25)'}`,
                    borderRadius: '16px',
                    padding: '3rem 2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: dragOver ? 'rgba(99,120,255,0.06)' : 'rgba(20,25,41,0.6)',
                    transition: 'all 0.2s',
                    marginBottom: '1.5rem',
                    boxShadow: dragOver ? '0 0 30px rgba(99,120,255,0.15)' : 'none',
                }}
            >
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📄</div>
                <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#c7d2fe' }}>
                    {dragOver ? 'Drop it here!' : 'Drag & drop your document'}
                </p>
                <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: 0 }}>or <span style={{ color: '#818cf8', textDecoration: 'underline' }}>click to browse</span> — PDF, DOCX, TXT supported</p>
                <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} style={{ display: 'none' }} />
            </div>

            {/* Selected File */}
            {file && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#141929', border: '1px solid rgba(99,120,255,0.2)', borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ width: '40px', height: '40px', background: extColors[ext] || '#6378ff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '800', color: 'white', flexShrink: 0 }}>{ext}</div>
                    <div style={{ flexGrow: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: '500', margin: '0 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</p>
                        <p style={{ color: '#64748b', fontSize: '0.8rem', margin: 0 }}>{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button onClick={() => setFile(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '1.1rem', padding: '4px', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                        onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>✕</button>
                </div>
            )}

            {/* Upload Button */}
            <button
                onClick={handleUpload}
                disabled={!file || status === 'uploading'}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '0.95rem' }}
            >
                {status === 'uploading' ? (
                    <><div className="spinner" />Processing & Indexing into Endee...</>
                ) : (
                    <>⬆ Upload &amp; Index Document</>
                )}
            </button>

            {/* Feedback */}
            {status === 'success' && (
                <div className="animate-fade-in" style={{ marginTop: '1.25rem', padding: '1rem 1.25rem', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '12px', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.1rem' }}>✅</span>
                    <div>
                        <p style={{ fontWeight: '600', color: '#22c55e', margin: '0 0 4px' }}>Indexed Successfully</p>
                        <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.88rem' }}>{message}</p>
                    </div>
                </div>
            )}
            {status === 'error' && (
                <div className="animate-fade-in" style={{ marginTop: '1.25rem', padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '12px', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.1rem' }}>⚠️</span>
                    <div>
                        <p style={{ fontWeight: '600', color: '#ef4444', margin: '0 0 4px' }}>Upload Failed</p>
                        <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.88rem' }}>{message}</p>
                    </div>
                </div>
            )}

            {/* Info cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2.5rem' }}>
                {[
                    { icon: '🔪', title: 'Smart Chunking', desc: '400-word chunks with 50-word overlap preserve context across boundaries.' },
                    { icon: '📐', title: 'Vector Embedding', desc: 'all-MiniLM-L6-v2 model produces 384-dim dense vectors for high recall.' },
                    { icon: '🗄️', title: 'Endee Storage', desc: 'Vectors are persisted to Endee with cosine similarity indexing.' },
                    { icon: '⚡', title: 'Instant Search', desc: 'Participants get answers in real-time via semantic nearest-neighbor search.' },
                ].map((item, i) => (
                    <div key={i} style={{ background: '#0f1628', border: '1px solid rgba(99,120,255,0.1)', borderRadius: '12px', padding: '1rem' }}>
                        <div style={{ fontSize: '1.2rem', marginBottom: '6px' }}>{item.icon}</div>
                        <p style={{ fontSize: '0.83rem', fontWeight: '600', color: '#c7d2fe', margin: '0 0 4px' }}>{item.title}</p>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>{item.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
