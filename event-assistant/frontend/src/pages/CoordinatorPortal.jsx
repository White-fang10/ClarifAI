import React, { useState, useRef } from 'react';
import { uploadDocument } from '../services/api';
import {
    FileText, Scissors, Brain, Database, Search, Sparkles,
    Zap, Server, Code2, Bot, Hash, Package,
    UploadCloud, FolderUp, CheckCircle, AlertTriangle, RefreshCw,
    Layers, Lightbulb,
} from 'lucide-react';

const WORKFLOW_STEPS = [
    { step: '01', icon: <FileText size={20} />, title: 'Document Upload', desc: 'Upload PDF, DOCX, or TXT event documents via the drag-and-drop interface.', color: '#6366F1' },
    { step: '02', icon: <Scissors size={20} />, title: 'Smart Chunking', desc: 'Documents split into 400-word chunks with 50-word overlap to preserve context.', color: '#8B5CF6' },
    { step: '03', icon: <Brain size={20} />, title: 'Semantic Embedding', desc: 'Each chunk encoded into 384-dim dense vector using sentence-transformers all-MiniLM-L6-v2.', color: '#A78BFA' },
    { step: '04', icon: <Database size={20} />, title: 'Endee Indexing', desc: 'Vectors persisted to Endee vector database with cosine similarity for high-recall retrieval.', color: '#6366F1' },
    { step: '05', icon: <Search size={20} />, title: 'Semantic Search', desc: 'Participant queries are embedded and compared via HNSW nearest-neighbor search.', color: '#8B5CF6' },
    { step: '06', icon: <Sparkles size={20} />, title: 'LLM Generation', desc: 'Top-K retrieved chunks passed to Gemini to generate a precise, attributed answer.', color: '#A78BFA' },
];

const TECH_STACK = [
    { icon: <Zap size={18} />, name: 'Endee', role: 'Vector Database', desc: 'C++ HNSW engine with cosine similarity, msgpack binary protocol, sub-millisecond search', color: '#6366F1' },
    { icon: <Server size={18} />, name: 'FastAPI', role: 'Backend API', desc: 'Async Python REST API with Pydantic models, automatic OpenAPI docs, CORS middleware', color: '#10B981' },
    { icon: <Code2 size={18} />, name: 'React + Vite', role: 'Frontend', desc: 'SPA with real-time chat UI, skeleton loaders, drag-and-drop upload', color: '#3B82F6' },
    { icon: <Bot size={18} />, name: 'Gemini 2.5 Flash', role: 'LLM', desc: 'Context-grounded answer generation, FAQ generation, and event metadata extraction', color: '#F59E0B' },
    { icon: <Hash size={18} />, name: 'all-MiniLM-L6-v2', role: 'Embeddings', desc: '384-dim sentence-transformer for semantic encoding — runs locally', color: '#EC4899' },
    { icon: <Package size={18} />, name: 'MessagePack', role: 'Serialization', desc: 'Binary msgpack protocol used for Endee insert and search — bypasses JSON limits', color: '#8B5CF6' },
];

const EXT_COLORS = { PDF: '#EF4444', DOCX: '#3B82F6', TXT: '#10B981', XLSX: '#16A34A', XLS: '#15803D', CSV: '#0EA5E9' };

/* ── Neumorphic section title ── */
function SectionTitle({ icon, title, subtitle }) {
    return (
        <div style={{ marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.35rem' }}>
                <div
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: '#F3F4F6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '4px 4px 10px rgba(163,177,198,0.45), -4px -4px 10px rgba(255,255,255,0.9)',
                    }}
                >
                    {icon}
                </div>
                <h2 style={{ fontSize: '1.15rem', margin: 0, color: '#111827', fontWeight: '700' }}>{title}</h2>
            </div>
            <p style={{ color: '#9CA3AF', fontSize: '0.84rem', margin: 0, paddingLeft: '46px' }}>{subtitle}</p>
        </div>
    );
}

export default function CoordinatorPortal() {
    const [files, setFiles] = useState([]);
    const [status, setStatus] = useState('idle');
    const [results, setResults] = useState(null);
    const [processingIdx, setProcessingIdx] = useState(-1);
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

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
        e.target.value = '';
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
        for (let i = 0; i < files.length; i++) {
            setProcessingIdx(i);
            await new Promise(r => setTimeout(r, 0));
        }
        try {
            const result = await uploadDocument(files);
            setResults(result);
            setStatus('done');
            const failedNames = new Set((result.results || []).filter(r => r.status === 'error').map(r => r.filename));
            setFiles(prev => prev.filter(f => failedNames.has(f.name)));
        } catch (err) {
            setResults({ error: err.response?.data?.detail || 'Upload failed. Is the backend running?', success_count: 0, error_count: files.length, total_chunks_indexed: 0, results: [] });
            setStatus('done');
        } finally {
            setProcessingIdx(-1);
        }
    };

    const isUploading = status === 'uploading';

    return (
        <div
            style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 2rem 5rem' }}
            className="animate-fade-in"
        >
            {/* Header */}
            <div
                style={{
                    marginBottom: '2.5rem',
                    background: '#FFFFFF',
                    borderRadius: '20px',
                    padding: '1.5rem 1.75rem',
                    boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
                    border: '1px solid #E5E7EB',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                }}
            >
                <div
                    style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        background: 'linear-gradient(135deg, #6366F1, #818CF8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '4px 4px 12px rgba(99,102,241,0.35), -2px -2px 6px rgba(255,255,255,0.8)',
                        flexShrink: 0,
                    }}
                >
                    <UploadCloud size={24} color="#fff" />
                </div>
                <div>
                    <h1 style={{ fontSize: '1.5rem', margin: '0 0 0.4rem', color: '#111827', fontWeight: '800' }}>Coordinator Portal</h1>
                    <p style={{ color: '#6B7280', lineHeight: '1.6', margin: 0, fontSize: '0.9rem' }}>
                        Upload event rulebooks, schedules, or guidelines. The system will chunk, embed, and index them into the{' '}
                        <strong style={{ color: '#6366F1' }}>Endee Vector Database</strong> for semantic search.
                    </p>
                </div>
            </div>

            {/* Dropzone */}
            <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{
                    border: `2px dashed ${dragOver ? '#6366F1' : '#C7D2FE'}`,
                    borderRadius: '20px',
                    padding: '2.5rem 2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: dragOver ? 'rgba(99,102,241,0.04)' : '#FAFAFA',
                    transition: 'all 0.25s ease',
                    marginBottom: '1.25rem',
                    boxShadow: dragOver
                        ? 'inset 6px 6px 16px rgba(99,102,241,0.1), inset -6px -6px 16px rgba(255,255,255,0.9)'
                        : 'inset 4px 4px 12px rgba(163,177,198,0.4), inset -4px -4px 12px rgba(255,255,255,0.9)',
                    transform: dragOver ? 'scale(1.01)' : 'scale(1)',
                }}
            >
                <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                    <div
                        style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '16px',
                            background: '#F3F4F6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: dragOver
                                ? 'inset 4px 4px 10px rgba(99,102,241,0.15), inset -4px -4px 10px rgba(255,255,255,0.8)'
                                : '5px 5px 14px rgba(163,177,198,0.45), -5px -5px 14px rgba(255,255,255,0.95)',
                            transition: 'all 0.25s',
                        }}
                    >
                        <FolderUp size={30} color={dragOver ? '#6366F1' : '#9CA3AF'} strokeWidth={1.5} />
                    </div>
                </div>
                <p style={{ fontWeight: '700', marginBottom: '0.35rem', color: '#111827', fontSize: '0.97rem' }}>
                    {dragOver ? 'Drop files here!' : 'Drag & drop multiple files'}
                </p>
                <p style={{ color: '#9CA3AF', fontSize: '0.84rem', marginBottom: '0.75rem' }}>
                    or <span style={{ color: '#6366F1', textDecoration: 'underline', fontWeight: '600' }}>click to browse</span> — select multiple files at once
                </p>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {['PDF', 'DOCX', 'TXT', 'XLSX', 'XLS', 'CSV'].map(t => (
                        <span
                            key={t}
                            style={{
                                fontSize: '0.68rem',
                                fontWeight: '700',
                                padding: '2px 9px',
                                borderRadius: '6px',
                                background: (EXT_COLORS[t] || '#6366F1') + '18',
                                color: EXT_COLORS[t] || '#6366F1',
                                border: `1px solid ${(EXT_COLORS[t] || '#6366F1')}40`,
                                boxShadow: '2px 2px 5px rgba(163,177,198,0.3), -2px -2px 5px rgba(255,255,255,0.9)',
                            }}
                        >
                            {t}
                        </span>
                    ))}
                </div>
                <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt,.xlsx,.xls,.csv" multiple onChange={handleFileChange} style={{ display: 'none' }} />
            </div>

            {/* File Queue */}
            {files.length > 0 && (
                <div className="animate-fade-in" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#6B7280', fontWeight: '600' }}>
                            {files.length} file{files.length > 1 ? 's' : ''} queued
                        </p>
                        {!isUploading && (
                            <button
                                onClick={() => { setFiles([]); setResults(null); setStatus('idle'); }}
                                style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', fontSize: '0.78rem', padding: '2px 8px', borderRadius: '6px', transition: 'color 0.2s', fontFamily: 'inherit' }}
                                onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
                                onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}
                            >
                                Clear all
                            </button>
                        )}
                    </div>
                    {files.map((f, i) => {
                        const ext = getExt(f.name);
                        const isProcessing = isUploading && processingIdx === i;
                        return (
                            <div
                                key={i}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.85rem',
                                    background: '#FFFFFF',
                                    border: `1.5px solid ${isProcessing ? '#6366F1' : '#E5E7EB'}`,
                                    borderRadius: '12px',
                                    padding: '0.7rem 1rem',
                                    boxShadow: isProcessing
                                        ? '4px 4px 12px rgba(99,102,241,0.2), -4px -4px 12px rgba(255,255,255,0.9)'
                                        : '4px 4px 10px rgba(163,177,198,0.35), -4px -4px 10px rgba(255,255,255,0.9)',
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                <div
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        background: (EXT_COLORS[ext] || '#6366F1') + '15',
                                        border: `1px solid ${(EXT_COLORS[ext] || '#6366F1')}40`,
                                        borderRadius: '8px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.6rem',
                                        fontWeight: '800',
                                        color: EXT_COLORS[ext] || '#6366F1',
                                        flexShrink: 0,
                                    }}
                                >
                                    {ext}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ margin: '0 0 2px', fontWeight: '600', fontSize: '0.88rem', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</p>
                                    <p style={{ margin: 0, fontSize: '0.74rem', color: '#9CA3AF' }}>{(f.size / 1024).toFixed(1)} KB</p>
                                </div>
                                {isProcessing ? (
                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                        <span className="typing-dot" style={{ background: '#6366F1' }} />
                                        <span className="typing-dot" style={{ background: '#6366F1', animationDelay: '0.2s' }} />
                                        <span className="typing-dot" style={{ background: '#6366F1', animationDelay: '0.4s' }} />
                                    </div>
                                ) : !isUploading ? (
                                    <button
                                        onClick={() => removeFile(i)}
                                        style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', fontSize: '1rem', padding: '4px', transition: 'color 0.2s', flexShrink: 0 }}
                                        onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
                                        onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}
                                    >
                                        ✕
                                    </button>
                                ) : (
                                    <div style={{ width: '20px', height: '20px', border: '2px solid #E5E7EB', borderRadius: '50%', flexShrink: 0 }} />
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
                style={{ width: '100%', justifyContent: 'center', padding: '0.95rem', fontSize: '0.95rem', borderRadius: '14px' }}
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
                    {!results.error && (
                        <div
                            style={{
                                padding: '1rem 1.25rem',
                                borderRadius: '14px',
                                marginBottom: '0.75rem',
                                background: results.error_count === 0 ? 'rgba(16,185,129,0.07)' : 'rgba(245,158,11,0.07)',
                                border: `1.5px solid ${results.error_count === 0 ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}`,
                                display: 'flex',
                                gap: '1rem',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                boxShadow: '4px 4px 12px rgba(163,177,198,0.3), -4px -4px 12px rgba(255,255,255,0.9)',
                            }}
                        >
                            {results.error_count === 0
                                ? <CheckCircle color="#10B981" size={22} />
                                : <AlertTriangle color="#F59E0B" size={22} />
                            }
                            <div style={{ flex: 1 }}>
                                <p style={{ margin: '0 0 2px', fontWeight: '700', color: results.error_count === 0 ? '#10B981' : '#F59E0B', fontSize: '0.9rem' }}>
                                    {results.success_count} of {results.total_files} file{results.total_files > 1 ? 's' : ''} indexed successfully
                                </p>
                                <p style={{ margin: 0, color: '#9CA3AF', fontSize: '0.82rem' }}>
                                    {results.total_chunks_indexed} total chunks stored in Endee
                                    {results.error_count > 0 && ` · ${results.error_count} failed`}
                                </p>
                            </div>
                        </div>
                    )}
                    {(results.results || []).map((r, i) => (
                        <div
                            key={i}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.6rem 1rem',
                                background: '#FFFFFF',
                                borderRadius: '10px',
                                marginBottom: '6px',
                                border: `1px solid ${r.status === 'success' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                                boxShadow: '3px 3px 8px rgba(163,177,198,0.3), -3px -3px 8px rgba(255,255,255,0.9)',
                            }}
                        >
                            {r.status === 'success' ? <CheckCircle size={16} color="#10B981" /> : <AlertTriangle size={16} color="#EF4444" />}
                            <span style={{ flex: 1, fontSize: '0.83rem', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.filename}</span>
                            {r.status === 'success'
                                ? <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: '700', flexShrink: 0 }}>{r.chunks_indexed} chunks</span>
                                : <span style={{ fontSize: '0.75rem', color: '#EF4444', flexShrink: 0, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.error}>{r.error}</span>
                            }
                        </div>
                    ))}
                    {results.error && (
                        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.06)', border: '1.5px solid rgba(239,68,68,0.2)', borderRadius: '12px', display: 'flex', gap: '0.75rem', boxShadow: '4px 4px 12px rgba(163,177,198,0.3), -4px -4px 12px rgba(255,255,255,0.9)' }}>
                            <AlertTriangle color="#EF4444" style={{ flexShrink: 0 }} />
                            <div>
                                <p style={{ fontWeight: '700', color: '#EF4444', margin: '0 0 4px' }}>Upload Failed</p>
                                <p style={{ color: '#6B7280', margin: 0, fontSize: '0.85rem' }}>{results.error}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── RAG WORKFLOW ── */}
            <div style={{ marginTop: '3.5rem' }}>
                <SectionTitle
                    icon={<RefreshCw size={18} color="#6366F1" />}
                    title="RAG Pipeline Workflow"
                    subtitle="How your uploaded document becomes an intelligent Q&A assistant in 6 steps."
                />
                <div style={{ position: 'relative' }}>
                    <div
                        style={{
                            position: 'absolute',
                            left: '23px',
                            top: '28px',
                            bottom: '28px',
                            width: '2px',
                            background: 'linear-gradient(to bottom, #6366F1, #A78BFA)',
                            opacity: 0.2,
                            borderRadius: '2px',
                            zIndex: 0,
                        }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {WORKFLOW_STEPS.map((step, i) => (
                            <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                                <div
                                    style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '50%',
                                        background: '#FFFFFF',
                                        border: `2px solid ${step.color}40`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        color: step.color,
                                        boxShadow: `5px 5px 14px rgba(163,177,198,0.45), -5px -5px 14px rgba(255,255,255,0.95)`,
                                    }}
                                >
                                    {step.icon}
                                </div>
                                <div
                                    style={{
                                        background: '#FFFFFF',
                                        border: `1px solid ${step.color}22`,
                                        borderRadius: '14px',
                                        padding: '0.85rem 1.15rem',
                                        flex: 1,
                                        boxShadow: '4px 4px 12px rgba(163,177,198,0.35), -4px -4px 12px rgba(255,255,255,0.95)',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.borderColor = `${step.color}55`;
                                        e.currentTarget.style.transform = 'translateX(4px)';
                                        e.currentTarget.style.boxShadow = `6px 6px 18px rgba(163,177,198,0.45), -6px -6px 18px rgba(255,255,255,0.95)`;
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.borderColor = `${step.color}22`;
                                        e.currentTarget.style.transform = 'translateX(0)';
                                        e.currentTarget.style.boxShadow = '4px 4px 12px rgba(163,177,198,0.35), -4px -4px 12px rgba(255,255,255,0.95)';
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                        <span style={{ fontSize: '0.68rem', fontWeight: '800', color: step.color, letterSpacing: '0.1em' }}>STEP {step.step}</span>
                                        <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#111827' }}>{step.title}</span>
                                    </div>
                                    <p style={{ color: '#6B7280', fontSize: '0.82rem', margin: 0, lineHeight: '1.55' }}>{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── TECH STACK ── */}
            <div style={{ marginTop: '3rem' }}>
                <SectionTitle
                    icon={<Layers size={18} color="#6366F1" />}
                    title="Tech Stack"
                    subtitle="Every component purpose-built for a production-grade RAG system."
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(255px, 1fr))', gap: '1rem' }}>
                    {TECH_STACK.map((tech, i) => (
                        <div
                            key={i}
                            style={{
                                background: '#FFFFFF',
                                border: `1.5px solid ${tech.color}20`,
                                borderRadius: '16px',
                                padding: '1.15rem 1.25rem',
                                boxShadow: '6px 6px 16px rgba(163,177,198,0.4), -6px -6px 16px rgba(255,255,255,0.95)',
                                transition: 'all 0.25s ease',
                                cursor: 'default',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.borderColor = `${tech.color}55`;
                                e.currentTarget.style.transform = 'translateY(-3px)';
                                e.currentTarget.style.boxShadow = `8px 10px 24px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,1)`;
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.borderColor = `${tech.color}20`;
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '6px 6px 16px rgba(163,177,198,0.4), -6px -6px 16px rgba(255,255,255,0.95)';
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <div
                                    style={{
                                        width: '38px',
                                        height: '38px',
                                        borderRadius: '10px',
                                        background: `${tech.color}12`,
                                        border: `1px solid ${tech.color}30`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: tech.color,
                                        flexShrink: 0,
                                        boxShadow: 'inset 3px 3px 6px rgba(163,177,198,0.3), inset -3px -3px 6px rgba(255,255,255,0.8)',
                                    }}
                                >
                                    {tech.icon}
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontWeight: '700', fontSize: '0.88rem', color: '#111827' }}>{tech.name}</p>
                                    <p style={{ margin: 0, fontSize: '0.7rem', color: tech.color, fontWeight: '700', letterSpacing: '0.05em' }}>{tech.role.toUpperCase()}</p>
                                </div>
                            </div>
                            <p style={{ color: '#6B7280', fontSize: '0.79rem', margin: 0, lineHeight: '1.55' }}>{tech.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Architecture note */}
            <div
                style={{
                    marginTop: '2rem',
                    padding: '1.1rem 1.35rem',
                    background: 'rgba(99,102,241,0.04)',
                    border: '1.5px solid rgba(99,102,241,0.18)',
                    borderRadius: '14px',
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'flex-start',
                    boxShadow: '4px 4px 12px rgba(163,177,198,0.3), -4px -4px 12px rgba(255,255,255,0.9)',
                }}
            >
                <Lightbulb size={20} color="#F59E0B" style={{ flexShrink: 0, marginTop: '2px' }} />
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#6B7280', lineHeight: '1.65' }}>
                    <strong style={{ color: '#6366F1' }}>Architecture:</strong> Upload → FastAPI → sentence-transformers →{' '}
                    <strong style={{ color: '#6366F1' }}>Endee msgpack insert</strong> → Participant query → embed →{' '}
                    <strong style={{ color: '#6366F1' }}>Endee HNSW search</strong> → Gemini LLM → attributed answer.
                    All vector operations happen locally via Endee's C++ engine.
                </p>
            </div>
        </div>
    );
}
