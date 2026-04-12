import React, { useState, useRef } from 'react';
import { uploadDocument } from '../services/api';

const WORKFLOW_STEPS = [
    {
        step: '01',
        icon: '📄',
        title: 'Document Upload',
        desc: 'Upload PDF, DOCX, or TXT event documents via the drag-and-drop interface.',
        color: '#6378ff',
    },
    {
        step: '02',
        icon: '🔪',
        title: 'Smart Chunking',
        desc: 'Documents split into 400-word chunks with 50-word overlap to preserve context across boundaries.',
        color: '#818cf8',
    },
    {
        step: '03',
        icon: '🧠',
        title: 'Semantic Embedding',
        desc: 'Each chunk is encoded into a 384-dimensional dense vector using sentence-transformers all-MiniLM-L6-v2.',
        color: '#a78bfa',
    },
    {
        step: '04',
        icon: '🗄️',
        title: 'Endee Indexing',
        desc: 'Vectors are persisted to the Endee vector database with cosine similarity space for high-recall retrieval.',
        color: '#c084fc',
    },
    {
        step: '05',
        icon: '🔍',
        title: 'Semantic Search',
        desc: "Participant queries are embedded and compared via HNSW nearest-neighbor search against the indexed vectors.",
        color: '#e879f9',
    },
    {
        step: '06',
        icon: '✨',
        title: 'LLM Generation',
        desc: 'Top-K retrieved chunks are assembled as context and passed to Gemini to generate a precise, attributed answer.',
        color: '#f472b6',
    },
];

const TECH_STACK = [
    { icon: '⚡', name: 'Endee', role: 'Vector Database', desc: 'C++ HNSW engine with cosine similarity, msgpack binary protocol, sub-millisecond search', color: '#6378ff' },
    { icon: '🐍', name: 'FastAPI', role: 'Backend API', desc: 'Async Python REST API with Pydantic models, automatic OpenAPI docs, CORS middleware', color: '#22c55e' },
    { icon: '⚛️', name: 'React + Vite', role: 'Frontend', desc: 'SPA with real-time chat UI, streaming skeleton loaders, drag-and-drop upload', color: '#38bdf8' },
    { icon: '🤖', name: 'Gemini 2.5 Flash', role: 'LLM', desc: 'Context-grounded answer generation, FAQ generation, and event metadata extraction via JSON mode', color: '#f59e0b' },
    { icon: '🔡', name: 'all-MiniLM-L6-v2', role: 'Embeddings', desc: '384-dim sentence-transformer for semantic document and query encoding, runs locally', color: '#ec4899' },
    { icon: '📦', name: 'MessagePack', role: 'Serialization', desc: 'Binary msgpack protocol used for Endee insert and search — bypasses JSON memory limits', color: '#a78bfa' },
];

export default function CoordinatorPortal() {
    const [files, setFiles] = useState([]);           // File objects in queue
    const [status, setStatus] = useState('idle');     // idle | uploading | done
    const [results, setResults] = useState(null);     // batch result from backend
    const [processingIdx, setProcessingIdx] = useState(-1); // which file index is being processed (UI hint)
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const EXT_COLORS = { PDF: '#ef4444', DOCX: '#3b82f6', TXT: '#22c55e', XLSX: '#16a34a', XLS: '#15803d', CSV: '#0ea5e9' };
    const getExt = (name) => name.split('.').pop().toUpperCase();

    const addFiles = (incoming) => {
        const existing = new Set(files.map(f => f.name + f.size));
        const fresh = Array.from(incoming).filter(f => !existing.has(f.name + f.size));
        setFiles(prev => [...prev, ...fresh]);
        setResults(null);
        setStatus('idle');
    };

    const handleFileChange = (e) => {
        if (e.target.files?.length) addFiles(e.target.files);
        e.target.value = '';            // reset so same file can be re-added after removal
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
    };

    const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

    const handleUpload = async () => {
        if (!files.length) return;
        setStatus('uploading');
        setResults(null);

        // Show a sequential processing hint for each file
        for (let i = 0; i < files.length; i++) {
            setProcessingIdx(i);
            await new Promise(r => setTimeout(r, 0)); // yield to re-render
        }

        try {
            const result = await uploadDocument(files);
            setResults(result);
            setStatus('done');
            // Remove successfully uploaded files from the queue
            const failedNames = new Set(
                (result.results || []).filter(r => r.status === 'error').map(r => r.filename)
            );
            setFiles(prev => prev.filter(f => failedNames.has(f.name)));
        } catch (err) {
            setResults({
                error: err.response?.data?.detail || 'Upload failed. Is the backend running?',
                success_count: 0,
                error_count: files.length,
                total_chunks_indexed: 0,
                results: [],
            });
            setStatus('done');
        } finally {
            setProcessingIdx(-1);
        }
    };

    const isUploading = status === 'uploading';

    return (
        <div style={{ maxWidth: '840px', margin: '0 auto', padding: '3rem 2rem 4rem' }} className="animate-fade-in">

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
                    padding: '2.5rem 2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: dragOver ? 'rgba(99,120,255,0.06)' : 'rgba(20,25,41,0.6)',
                    transition: 'all 0.2s',
                    marginBottom: '1.25rem',
                    boxShadow: dragOver ? '0 0 30px rgba(99,120,255,0.15)' : 'none',
                }}
            >
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📂</div>
                <p style={{ fontWeight: '600', marginBottom: '0.4rem', color: '#c7d2fe' }}>
                    {dragOver ? 'Drop files here!' : 'Drag & drop multiple files'}
                </p>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.6rem' }}>
                    or <span style={{ color: '#818cf8', textDecoration: 'underline' }}>click to browse</span> — select multiple files at once
                </p>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {['PDF', 'DOCX', 'TXT', 'XLSX', 'XLS', 'CSV'].map(t => (
                        <span key={t} style={{ fontSize: '0.7rem', fontWeight: '700', padding: '2px 8px', borderRadius: '4px', background: EXT_COLORS[t] + '22', color: EXT_COLORS[t], border: `1px solid ${EXT_COLORS[t]}44` }}>{t}</span>
                    ))}
                </div>
                <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt,.xlsx,.xls,.csv" multiple onChange={handleFileChange} style={{ display: 'none' }} />
            </div>

            {/* File Queue */}
            {files.length > 0 && (
                <div className="animate-fade-in" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', fontWeight: '500' }}>
                            {files.length} file{files.length > 1 ? 's' : ''} queued
                        </p>
                        {!isUploading && (
                            <button onClick={() => { setFiles([]); setResults(null); setStatus('idle'); }}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.78rem', padding: '2px 6px', borderRadius: '4px', transition: 'color 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                                onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
                                Clear all
                            </button>
                        )}
                    </div>
                    {files.map((f, i) => {
                        const ext = getExt(f.name);
                        const isProcessing = isUploading && processingIdx === i;
                        return (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', background: '#141929', border: `1px solid ${isProcessing ? 'rgba(99,120,255,0.4)' : 'rgba(99,120,255,0.15)'}`, borderRadius: '10px', padding: '0.7rem 1rem', transition: 'border-color 0.3s' }}>
                                <div style={{ width: '34px', height: '34px', background: (EXT_COLORS[ext] || '#6378ff') + '22', border: `1px solid ${(EXT_COLORS[ext] || '#6378ff')}44`, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: '800', color: EXT_COLORS[ext] || '#818cf8', flexShrink: 0 }}>{ext}</div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ margin: '0 0 2px', fontWeight: '500', fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</p>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>{(f.size / 1024).toFixed(1)} KB</p>
                                </div>
                                {isProcessing ? (
                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                        {[0,1,2].map(d => (
                                            <div key={d} style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#6378ff', opacity: 0.8, animation: `pulse-glow 1s ease ${d * 0.15}s infinite` }} />
                                        ))}
                                    </div>
                                ) : !isUploading ? (
                                    <button onClick={() => removeFile(i)}
                                        style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: '1rem', padding: '4px', transition: 'color 0.2s', flexShrink: 0 }}
                                        onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                                        onMouseLeave={e => e.currentTarget.style.color = '#475569'}>✕</button>
                                ) : (
                                    <div style={{ width: '20px', height: '20px', border: '2px solid rgba(99,120,255,0.2)', borderRadius: '50%', flexShrink: 0 }} />
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Upload Button */}
            <button
                onClick={handleUpload}
                disabled={!files.length || isUploading}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '0.95rem' }}
            >
                {isUploading ? (
                    <><div className="spinner" />Processing {files.length} file{files.length > 1 ? 's' : ''} &amp; Indexing into Endee...</>
                ) : (
                    <>⬆ Upload &amp; Index {files.length > 1 ? `${files.length} Files` : 'Document'}</>
                )}
            </button>

            {/* Results */}
            {status === 'done' && results && (
                <div className="animate-fade-in" style={{ marginTop: '1.25rem' }}>
                    {/* Summary bar */}
                    {!results.error && (
                        <div style={{ padding: '0.85rem 1.1rem', borderRadius: '10px', marginBottom: '0.75rem', background: results.error_count === 0 ? 'rgba(34,197,94,0.08)' : 'rgba(245,158,11,0.08)', border: `1px solid ${results.error_count === 0 ? 'rgba(34,197,94,0.25)' : 'rgba(245,158,11,0.25)'}`, display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.1rem' }}>{results.error_count === 0 ? '✅' : '⚠️'}</span>
                            <div style={{ flex: 1 }}>
                                <p style={{ margin: '0 0 2px', fontWeight: '600', color: results.error_count === 0 ? '#22c55e' : '#f59e0b', fontSize: '0.9rem' }}>
                                    {results.success_count} of {results.total_files} file{results.total_files > 1 ? 's' : ''} indexed successfully
                                </p>
                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.82rem' }}>
                                    {results.total_chunks_indexed} total chunks stored in Endee
                                    {results.error_count > 0 && ` · ${results.error_count} failed`}
                                </p>
                            </div>
                        </div>
                    )}
                    {/* Per-file result rows */}
                    {(results.results || []).map((r, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.55rem 0.9rem', background: '#0f1628', borderRadius: '8px', marginBottom: '6px', border: `1px solid ${r.status === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'}` }}>
                            <span style={{ fontSize: '0.95rem' }}>{r.status === 'success' ? '✅' : '❌'}</span>
                            <span style={{ flex: 1, fontSize: '0.83rem', color: '#c7d2fe', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.filename}</span>
                            {r.status === 'success' ? (
                                <span style={{ fontSize: '0.75rem', color: '#4ade80', fontWeight: '600', flexShrink: 0 }}>{r.chunks_indexed} chunks</span>
                            ) : (
                                <span style={{ fontSize: '0.75rem', color: '#f87171', flexShrink: 0, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.error}>{r.error}</span>
                            )}
                        </div>
                    ))}
                    {/* Hard error (network/server) */}
                    {results.error && (
                        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '10px', display: 'flex', gap: '0.75rem' }}>
                            <span>⚠️</span>
                            <div>
                                <p style={{ fontWeight: '600', color: '#ef4444', margin: '0 0 4px' }}>Upload Failed</p>
                                <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.85rem' }}>{results.error}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── RAG WORKFLOW SECTION ── */}
            <div style={{ marginTop: '3.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>🔄</span>
                    <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#c7d2fe' }}>RAG Pipeline Workflow</h2>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.75rem', marginTop: '0.3rem' }}>
                    How your uploaded document becomes an intelligent Q&amp;A assistant in 6 steps.
                </p>

                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '23px', top: '28px', bottom: '28px', width: '2px', background: 'linear-gradient(to bottom, #6378ff, #f472b6)', opacity: 0.25, borderRadius: '2px', zIndex: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {WORKFLOW_STEPS.map((step, i) => (
                            <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: `${step.color}22`, border: `2px solid ${step.color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '1.1rem' }}>
                                    {step.icon}
                                </div>
                                <div style={{ background: '#0f1628', border: `1px solid ${step.color}22`, borderRadius: '12px', padding: '0.85rem 1.1rem', flex: 1, transition: 'border-color 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = `${step.color}55`}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = `${step.color}22`}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: '700', color: step.color, letterSpacing: '0.08em', opacity: 0.8 }}>STEP {step.step}</span>
                                        <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#c7d2fe' }}>{step.title}</span>
                                    </div>
                                    <p style={{ color: '#64748b', fontSize: '0.82rem', margin: 0, lineHeight: '1.55' }}>{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── TECH STACK SECTION ── */}
            <div style={{ marginTop: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>🛠️</span>
                    <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#c7d2fe' }}>Tech Stack</h2>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.75rem', marginTop: '0.3rem' }}>
                    Every component purpose-built for a production-grade RAG system.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                    {TECH_STACK.map((tech, i) => (
                        <div key={i}
                            style={{ background: '#0f1628', border: `1px solid ${tech.color}22`, borderRadius: '14px', padding: '1.1rem 1.2rem', transition: 'all 0.2s', cursor: 'default' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = `${tech.color}55`; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${tech.color}15`; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = `${tech.color}22`; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${tech.color}18`, border: `1px solid ${tech.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                                    {tech.icon}
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontWeight: '700', fontSize: '0.88rem', color: '#e2e8f0' }}>{tech.name}</p>
                                    <p style={{ margin: 0, fontSize: '0.71rem', color: tech.color, fontWeight: '600', letterSpacing: '0.04em' }}>{tech.role.toUpperCase()}</p>
                                </div>
                            </div>
                            <p style={{ color: '#64748b', fontSize: '0.79rem', margin: 0, lineHeight: '1.55' }}>{tech.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Architecture note */}
            <div style={{ marginTop: '2rem', padding: '1rem 1.25rem', background: 'rgba(99,120,255,0.05)', border: '1px solid rgba(99,120,255,0.15)', borderRadius: '12px', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>💡</span>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', lineHeight: '1.6' }}>
                    <strong style={{ color: '#818cf8' }}>Architecture:</strong> Upload → FastAPI → sentence-transformers → <strong style={{ color: '#818cf8' }}>Endee msgpack insert</strong> → Participant query → embed → <strong style={{ color: '#818cf8' }}>Endee HNSW search</strong> → Gemini LLM → attributed answer.
                    All vector operations happen locally via Endee's C++ engine — no external vector DB dependency.
                </p>
            </div>
        </div>
    );
}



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
    const extColors = { PDF: '#ef4444', DOCX: '#3b82f6', TXT: '#22c55e', XLSX: '#16a34a', XLS: '#15803d', CSV: '#0ea5e9' };

    return (
        <div style={{ maxWidth: '840px', margin: '0 auto', padding: '3rem 2rem 4rem' }} className="animate-fade-in">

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
                <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>or <span style={{ color: '#818cf8', textDecoration: 'underline' }}>click to browse</span></p>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {['PDF', 'DOCX', 'TXT', 'XLSX', 'XLS', 'CSV'].map(t => (
                        <span key={t} style={{ fontSize: '0.7rem', fontWeight: '700', padding: '2px 8px', borderRadius: '4px', background: extColors[t] + '22', color: extColors[t], border: `1px solid ${extColors[t]}44` }}>{t}</span>
                    ))}
                </div>
                <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt,.xlsx,.xls,.csv" onChange={handleFileChange} style={{ display: 'none' }} />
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
                    <><div className="spinner" />Processing &amp; Indexing into Endee...</>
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

            {/* ── RAG WORKFLOW SECTION ── */}
            <div style={{ marginTop: '3.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>🔄</span>
                    <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#c7d2fe' }}>RAG Pipeline Workflow</h2>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.75rem', marginTop: '0.3rem' }}>
                    How your uploaded document becomes an intelligent Q&amp;A assistant in 6 steps.
                </p>

                <div style={{ position: 'relative' }}>
                    {/* Vertical connector line */}
                    <div style={{ position: 'absolute', left: '23px', top: '28px', bottom: '28px', width: '2px', background: 'linear-gradient(to bottom, #6378ff, #f472b6)', opacity: 0.25, borderRadius: '2px', zIndex: 0 }} />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {WORKFLOW_STEPS.map((step, i) => (
                            <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                                {/* Step number circle */}
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: `${step.color}22`, border: `2px solid ${step.color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '1.1rem' }}>
                                    {step.icon}
                                </div>
                                <div style={{ background: '#0f1628', border: `1px solid ${step.color}22`, borderRadius: '12px', padding: '0.85rem 1.1rem', flex: 1, transition: 'border-color 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = `${step.color}55`}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = `${step.color}22`}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: '700', color: step.color, letterSpacing: '0.08em', opacity: 0.8 }}>STEP {step.step}</span>
                                        <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#c7d2fe' }}>{step.title}</span>
                                    </div>
                                    <p style={{ color: '#64748b', fontSize: '0.82rem', margin: 0, lineHeight: '1.55' }}>{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── TECH STACK SECTION ── */}
            <div style={{ marginTop: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>🛠️</span>
                    <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#c7d2fe' }}>Tech Stack</h2>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.75rem', marginTop: '0.3rem' }}>
                    Every component purpose-built for a production-grade RAG system.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                    {TECH_STACK.map((tech, i) => (
                        <div key={i}
                            style={{ background: '#0f1628', border: `1px solid ${tech.color}22`, borderRadius: '14px', padding: '1.1rem 1.2rem', transition: 'all 0.2s', cursor: 'default' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = `${tech.color}55`; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${tech.color}15`; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = `${tech.color}22`; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${tech.color}18`, border: `1px solid ${tech.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                                    {tech.icon}
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontWeight: '700', fontSize: '0.88rem', color: '#e2e8f0' }}>{tech.name}</p>
                                    <p style={{ margin: 0, fontSize: '0.71rem', color: tech.color, fontWeight: '600', letterSpacing: '0.04em' }}>{tech.role.toUpperCase()}</p>
                                </div>
                            </div>
                            <p style={{ color: '#64748b', fontSize: '0.79rem', margin: 0, lineHeight: '1.55' }}>{tech.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Architecture diagram note */}
            <div style={{ marginTop: '2rem', padding: '1rem 1.25rem', background: 'rgba(99,120,255,0.05)', border: '1px solid rgba(99,120,255,0.15)', borderRadius: '12px', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>💡</span>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', lineHeight: '1.6' }}>
                    <strong style={{ color: '#818cf8' }}>Architecture:</strong> Upload → FastAPI → sentence-transformers → <strong style={{ color: '#818cf8' }}>Endee msgpack insert</strong> → Participant query → embed → <strong style={{ color: '#818cf8' }}>Endee HNSW search</strong> → Gemini LLM → attributed answer.
                    All vector operations happen locally via Endee's C++ engine — no external vector DB dependency.
                </p>
            </div>
        </div>
    );
}
