import React from 'react';
import { Info, Target, GraduationCap, Laptop, Globe, ExternalLink, Mail, Phone } from 'lucide-react';

export default function About() {
    return (
        <div style={{ maxWidth: '840px', margin: '0 auto', padding: '3rem 2rem 4rem' }} className="animate-fade-in">
            {/* Header */}
            <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                    <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(245,158,11,0.35)', color: '#fff' }}><Info size={24} strokeWidth={2.5} /></div>
                    <h1 style={{ fontSize: '2rem', margin: 0, fontWeight: '800', background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>About the Project</h1>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
                    Discover the vision behind ClarifAI and the creator who built it.
                </p>
            </div>

            <div style={{ display: 'grid', gap: '2rem' }}>
                {/* Purpose Section */}
                <div style={{ background: '#0f1628', border: '1px solid rgba(99,120,255,0.2)', borderRadius: '16px', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(99,120,255,0.1) 0%, transparent 70%)', transform: 'translate(50%, -50%)' }} />
                    <h2 style={{ fontSize: '1.3rem', color: '#c7d2fe', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Target size={22} color="#818cf8" /> Why ClarifAI?
                    </h2>
                    <p style={{ color: '#94a3b8', lineHeight: '1.7', marginBottom: '1rem' }}>
                        <strong>ClarifAI</strong> (formerly Event Assistant) was engineered from the ground up as a response to the SDE/AI Internship challenge. The core objective was to build a real-world, production-style AI system leveraging the <strong style={{ color: '#818cf8' }}>Endee Vector Database</strong>.
                    </p>
                    <p style={{ color: '#94a3b8', lineHeight: '1.7', margin: 0 }}>
                        Instead of just building a generic RAG app, ClarifAI specifically targets the operational chaos of managing events and hackathons. It seamlessly ingests rulebooks, schedules, and guidelines to act as an instantaneous, hallucination-free answering engine for participants. It showcases the integration of semantic embeddings, Python async APIs, efficient binary `msgpack` transport to C++, and reactive frontends.
                    </p>
                </div>

                {/* Creator Profile Section */}
                <div style={{ background: 'linear-gradient(145deg, #141929, #0f1628)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '16px', padding: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Avatar */}
                    <img 
                        src="/profile.jpg" 
                        alt="Pranesh V"
                        style={{ width: '110px', height: '110px', borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(34,197,94,0.4)', flexShrink: 0, boxShadow: '0 10px 25px rgba(34,197,94,0.2)' }}
                    />

                    <div style={{ flex: 1, minWidth: '250px' }}>
                        <h2 style={{ fontSize: '1.8rem', color: '#f8fafc', margin: '0 0 0.25rem', fontWeight: '800' }}>Pranesh V</h2>
                        <p style={{ color: '#4ade80', fontWeight: '600', letterSpacing: '0.05em', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '1rem' }}>
                            Full Stack &amp; AI Developer
                        </p>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                                <GraduationCap size={16} color="#fbbf24" style={{ flexShrink: 0 }} /> <span>Pre-final year student at <strong>V.S.B Engineering College</strong></span>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                                <Laptop size={16} color="#38bdf8" style={{ flexShrink: 0 }} /> <span>Department of Information Technology</span>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                                <Globe size={16} color="#a78bfa" style={{ flexShrink: 0 }} /> <span>Passionate about AI infrastructure &amp; scalable web systems</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <a 
                                href="https://pranesh-portfolio-psi.vercel.app/" 
                                target="_blank" 
                                rel="noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.6rem 1.2rem', background: 'rgba(34,197,94,0.1)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.4)', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(34,197,94,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(34,197,94,0.1)'; e.currentTarget.style.transform = 'none' }}
                            >
                                <ExternalLink size={16} /> Portfolio
                            </a>
                            <a 
                                href="mailto:esppranesh@gmail.com" 
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.6rem 1.2rem', background: 'rgba(56,189,248,0.1)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.4)', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(56,189,248,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(56,189,248,0.1)'; e.currentTarget.style.transform = 'none' }}
                            >
                                <Mail size={16} /> Email
                            </a>
                            <a 
                                href="tel:8807149866" 
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.6rem 1.2rem', background: 'rgba(167,139,250,0.1)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.4)', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.1)'; e.currentTarget.style.transform = 'none' }}
                            >
                                <Phone size={16} /> 8807149866
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style={{ marginTop: '4rem', textAlign: 'center', color: '#475569', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
                <p style={{ margin: 0 }}>Designed for the Software Development Engineer (SDE) AI Internship evaluation.</p>
                <img 
                    src="/endee-logo.png" 
                    alt="Endee Logo" 
                    style={{ height: '35px', opacity: 0.8, filter: 'grayscale(100%)', transition: 'all 0.3s' }} 
                    onMouseEnter={e => { e.currentTarget.style.filter = 'grayscale(0%)'; e.currentTarget.style.opacity = 1; }} 
                    onMouseLeave={e => { e.currentTarget.style.filter = 'grayscale(100%)'; e.currentTarget.style.opacity = 0.8; }} 
                />
            </div>
        </div>
    );
}
