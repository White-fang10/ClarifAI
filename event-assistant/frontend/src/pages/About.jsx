import React from 'react';
import { Info, Target, GraduationCap, Laptop, Globe, ExternalLink, Mail, Phone } from 'lucide-react';

function InfoRow({ icon, children }) {
    return (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', color: '#6B7280', fontSize: '0.9rem' }}>
            <div
                style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    background: '#F3F4F6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '3px 3px 7px rgba(163,177,198,0.4), -3px -3px 7px rgba(255,255,255,0.9)',
                    flexShrink: 0,
                }}
            >
                {icon}
            </div>
            <span style={{ paddingTop: '5px', lineHeight: '1.6' }}>{children}</span>
        </div>
    );
}

function ContactLink({ href, icon, label, color }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '0.6rem 1.2rem',
                background: '#FFFFFF',
                color: color,
                border: `1.5px solid ${color}40`,
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '0.85rem',
                transition: 'all 0.25s ease',
                boxShadow: '4px 4px 10px rgba(163,177,198,0.4), -4px -4px 10px rgba(255,255,255,0.9)',
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.background = color;
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.boxShadow = `4px 6px 16px ${color}40, -4px -4px 10px rgba(255,255,255,0.9)`;
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.color = color;
                e.currentTarget.style.boxShadow = '4px 4px 10px rgba(163,177,198,0.4), -4px -4px 10px rgba(255,255,255,0.9)';
            }}
        >
            {icon} {label}
        </a>
    );
}

export default function About() {
    return (
        <div
            style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 2rem 5rem' }}
            className="animate-fade-in"
        >
            {/* Header */}
            <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '72px',
                        height: '72px',
                        background: '#FFFFFF',
                        borderRadius: '20px',
                        marginBottom: '1.25rem',
                        boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
                        border: '1px solid rgba(99,102,241,0.15)',
                    }}
                >
                    <Info size={30} color="#6366F1" strokeWidth={2} />
                </div>
                <h1
                    style={{
                        fontSize: '2.2rem',
                        margin: '0 0 0.75rem',
                        fontWeight: '800',
                        letterSpacing: '-0.02em',
                    }}
                    className="gradient-text"
                >
                    About the Project
                </h1>
                <p style={{ color: '#6B7280', fontSize: '1.05rem', maxWidth: '560px', margin: '0 auto', lineHeight: '1.7' }}>
                    Discover the vision behind ClarifAI and the creator who built it.
                </p>
            </div>

            <div style={{ display: 'grid', gap: '1.75rem' }}>
                {/* Purpose Section */}
                <div
                    style={{
                        background: '#FFFFFF',
                        border: '1px solid #E5E7EB',
                        borderRadius: '20px',
                        padding: '2rem',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
                    }}
                >
                    {/* Accent blob */}
                    <div
                        style={{
                            position: 'absolute',
                            top: '-30px',
                            right: '-30px',
                            width: '140px',
                            height: '140px',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
                            pointerEvents: 'none',
                        }}
                    />
                    <h2
                        style={{
                            fontSize: '1.2rem',
                            color: '#111827',
                            marginBottom: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontWeight: '700',
                        }}
                    >
                        <div
                            style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '9px',
                                background: '#F3F4F6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: 'inset 3px 3px 7px rgba(163,177,198,0.4), inset -3px -3px 7px rgba(255,255,255,0.9)',
                            }}
                        >
                            <Target size={18} color="#6366F1" />
                        </div>
                        Why ClarifAI?
                    </h2>
                    <p style={{ color: '#6B7280', lineHeight: '1.75', marginBottom: '1rem', fontSize: '0.93rem' }}>
                        <strong style={{ color: '#111827' }}>ClarifAI</strong> (formerly Event Assistant) was engineered from the ground up as a response to the SDE/AI Internship challenge. The core objective was to build a real-world, production-style AI system leveraging the <strong style={{ color: '#6366F1' }}>Endee Vector Database</strong>.
                    </p>
                    <p style={{ color: '#6B7280', lineHeight: '1.75', margin: 0, fontSize: '0.93rem' }}>
                        Instead of just building a generic RAG app, ClarifAI specifically targets the operational chaos of managing events and hackathons. It seamlessly ingests rulebooks, schedules, and guidelines to act as an instantaneous, hallucination-free answering engine for participants. It showcases the integration of semantic embeddings, Python async APIs, efficient binary <code style={{ background: '#F3F4F6', padding: '1px 6px', borderRadius: '5px', fontSize: '0.88em', color: '#6366F1', fontWeight: '600' }}>msgpack</code> transport to C++, and reactive frontends.
                    </p>
                </div>

                {/* Creator Profile Section */}
                <div
                    style={{
                        background: '#FFFFFF',
                        border: '1px solid #E5E7EB',
                        borderRadius: '20px',
                        padding: '2rem',
                        display: 'flex',
                        gap: '2rem',
                        flexWrap: 'wrap',
                        alignItems: 'flex-start',
                        boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
                    }}
                >
                    {/* Avatar with neumorphic frame */}
                    <div
                        style={{
                            width: '110px',
                            height: '110px',
                            borderRadius: '50%',
                            padding: '4px',
                            background: '#F3F4F6',
                            boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
                            flexShrink: 0,
                        }}
                    >
                        <img
                            src="/profile.jpg"
                            alt="Pranesh V"
                            style={{
                                width: '100%',
                                height: '100%',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                display: 'block',
                                border: '2px solid rgba(99,102,241,0.2)',
                            }}
                        />
                    </div>

                    <div style={{ flex: 1, minWidth: '240px' }}>
                        <h2 style={{ fontSize: '1.75rem', color: '#111827', margin: '0 0 0.2rem', fontWeight: '800', letterSpacing: '-0.01em' }}>
                            Pranesh V
                        </h2>
                        <p
                            style={{
                                color: '#6366F1',
                                fontWeight: '700',
                                letterSpacing: '0.08em',
                                fontSize: '0.78rem',
                                textTransform: 'uppercase',
                                marginBottom: '1.25rem',
                            }}
                        >
                            Full Stack &amp; AI Developer
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
                            <InfoRow icon={<GraduationCap size={15} color="#F59E0B" />}>
                                Pre-final year student at <strong>V.S.B Engineering College</strong>
                            </InfoRow>
                            <InfoRow icon={<Laptop size={15} color="#3B82F6" />}>
                                Department of Information Technology
                            </InfoRow>
                            <InfoRow icon={<Globe size={15} color="#8B5CF6" />}>
                                Passionate about AI infrastructure &amp; scalable web systems
                            </InfoRow>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <ContactLink
                                href="https://pranesh-portfolio-psi.vercel.app/"
                                icon={<ExternalLink size={15} />}
                                label="Portfolio"
                                color="#6366F1"
                            />
                            <ContactLink
                                href="mailto:esppranesh@gmail.com"
                                icon={<Mail size={15} />}
                                label="Email"
                                color="#3B82F6"
                            />
                            <ContactLink
                                href="tel:8807149866"
                                icon={<Phone size={15} />}
                                label="8807149866"
                                color="#8B5CF6"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div
                style={{
                    marginTop: '3rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '1.25rem',
                }}
            >
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0.5rem 1.25rem',
                        background: '#FFFFFF',
                        border: '1.5px solid #E5E7EB',
                        borderRadius: '999px',
                        fontSize: '0.8rem',
                        color: '#9CA3AF',
                        boxShadow: '4px 4px 10px rgba(163,177,198,0.35), -4px -4px 10px rgba(255,255,255,0.9)',
                    }}
                >
                    Designed for the Software Development Engineer (SDE) AI Internship evaluation.
                </div>
                <div
                    style={{
                        background: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '10px 20px',
                        boxShadow: '5px 5px 14px rgba(163,177,198,0.4), -5px -5px 14px rgba(255,255,255,0.95)',
                        border: '1px solid #E5E7EB',
                    }}
                >
                    <img
                        src="/endee-logo.png"
                        alt="Endee Logo"
                        style={{ height: '32px', opacity: 0.7, filter: 'grayscale(80%)', transition: 'all 0.35s ease', display: 'block' }}
                        onMouseEnter={e => { e.currentTarget.style.filter = 'grayscale(0%)'; e.currentTarget.style.opacity = '1'; }}
                        onMouseLeave={e => { e.currentTarget.style.filter = 'grayscale(80%)'; e.currentTarget.style.opacity = '0.7'; }}
                    />
                </div>
            </div>
        </div>
    );
}
