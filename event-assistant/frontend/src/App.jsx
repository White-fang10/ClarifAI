import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Database, Brain, FileText, Link as LinkIcon } from 'lucide-react';
import CoordinatorPortal from './pages/CoordinatorPortal';
import ParticipantPortal from './pages/ParticipantPortal';
import About from './pages/About';

/* ── Logo with animation ── */
function LogoMark({ size = 36, animated = false }) {
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '10px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        animation: animated ? 'logo-spin-in 0.7s cubic-bezier(0.34,1.56,0.64,1) both, logo-glow 3s ease 0.8s infinite' : 'none',
        boxShadow: '6px 6px 14px rgba(163,177,198,0.45), -4px -4px 10px rgba(255,255,255,0.9)',
        background: '#fff',
      }}
    >
      <img
        src="/logo.png"
        alt="ClarifAI"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
        onError={(e) => {
          // Fallback if logo.png is missing
          e.currentTarget.style.display = 'none';
          e.currentTarget.parentElement.style.background = 'linear-gradient(135deg, #6366F1, #818CF8)';
          e.currentTarget.parentElement.innerHTML = '<span style="color:white;font-weight:800;font-size:' + (size * 0.45) + 'px;font-family:inherit">C</span>';
        }}
      />
    </div>
  );
}

/* ── Navbar ── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav
      style={{
        background: scrolled ? 'rgba(249,250,251,0.92)' : 'rgba(255,255,255,0.98)',
        backdropFilter: 'blur(16px)',
        borderBottom: `1px solid #E5E7EB`,
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: scrolled
          ? '0 4px 20px rgba(163,177,198,0.35), 0 -1px 0 rgba(255,255,255,0.9)'
          : '0 2px 12px rgba(163,177,198,0.2)',
        transition: 'all 0.3s ease',
      }}
    >
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
        <LogoMark size={36} />
        <span
          style={{
            fontWeight: '800',
            fontSize: '1.15rem',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-0.01em',
          }}
        >
          ClarifAI
        </span>
      </Link>
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
        <NavLink to="/coordinator">Coordinator</NavLink>
        <NavLink to="/participant">Participant</NavLink>
        <NavLink to="/about">About</NavLink>
      </div>
    </nav>
  );
}

function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      style={{
        padding: '0.45rem 1rem',
        borderRadius: '10px',
        fontSize: '0.875rem',
        fontWeight: '600',
        color: isActive ? '#6366F1' : '#6B7280',
        textDecoration: 'none',
        transition: 'all 0.2s',
        background: isActive ? 'rgba(99,102,241,0.1)' : 'transparent',
        boxShadow: isActive
          ? 'inset 2px 2px 6px rgba(99,102,241,0.12), inset -2px -2px 6px rgba(255,255,255,0.8)'
          : 'none',
        border: isActive ? '1.5px solid rgba(99,102,241,0.2)' : '1.5px solid transparent',
      }}
      onMouseEnter={e => {
        if (!isActive) {
          e.currentTarget.style.color = '#111827';
          e.currentTarget.style.background = '#F3F4F6';
          e.currentTarget.style.boxShadow = '3px 3px 8px rgba(163,177,198,0.4), -3px -3px 8px rgba(255,255,255,0.9)';
        }
      }}
      onMouseLeave={e => {
        if (!isActive) {
          e.currentTarget.style.color = '#6B7280';
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.boxShadow = 'none';
        }
      }}
    >
      {children}
    </Link>
  );
}

/* ── Landing Page ── */
function FeatureCard({ icon, title, desc, delay = 0 }) {
  return (
    <div
      className="animate-fade-in"
      style={{
        animationDelay: `${delay}ms`,
        background: '#FFFFFF',
        borderRadius: '20px',
        padding: '1.5rem',
        boxShadow: '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)',
        border: '1px solid rgba(255,255,255,0.8)',
        transition: 'all 0.3s ease',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '12px 12px 28px rgba(163,177,198,0.55), -12px -12px 28px rgba(255,255,255,1)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '8px 8px 20px rgba(163,177,198,0.5), -8px -8px 20px rgba(255,255,255,0.95)';
      }}
    >
      <div
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem',
          boxShadow: 'inset 3px 3px 8px rgba(163,177,198,0.4), inset -3px -3px 8px rgba(255,255,255,0.9)',
          background: '#F3F4F6',
        }}
      >
        {icon}
      </div>
      <h3 style={{ fontSize: '0.95rem', marginBottom: '0.4rem', color: '#111827', fontWeight: '700' }}>{title}</h3>
      <p style={{ fontSize: '0.83rem', color: '#6B7280', lineHeight: '1.65' }}>{desc}</p>
    </div>
  );
}

function Landing() {
  return (
    <div
      style={{ maxWidth: '920px', margin: '0 auto', padding: '5rem 2rem 5rem', textAlign: 'center' }}
      className="animate-fade-in"
    >
      {/* Badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: '#FFFFFF',
          border: '1.5px solid #E5E7EB',
          borderRadius: '999px',
          padding: '6px 18px',
          marginBottom: '2.5rem',
          fontSize: '0.78rem',
          color: '#6366F1',
          fontWeight: '600',
          boxShadow: '4px 4px 10px rgba(163,177,198,0.4), -4px -4px 10px rgba(255,255,255,0.9)',
          letterSpacing: '0.02em',
        }}
      >
        <span className="live-dot" />
        Powered by Endee Vector Database &amp; Gemini 2.5 Flash
      </div>

      {/* Big logo mark */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{
            width: '96px',
            height: '96px',
            borderRadius: '24px',
            overflow: 'hidden',
            boxShadow: '12px 12px 30px rgba(163,177,198,0.6), -12px -12px 30px rgba(255,255,255,1)',
            border: '2px solid rgba(255,255,255,0.9)',
            animation: 'logo-spin-in 0.8s cubic-bezier(0.34,1.56,0.64,1) both, logo-glow 3.5s ease 1s infinite',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/logo.png"
            alt="ClarifAI Logo"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            onError={e => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement.style.background = 'linear-gradient(135deg, #6366F1, #818CF8)';
              e.currentTarget.parentElement.innerHTML = '<span style="color:white;font-weight:800;font-size:38px;font-family:inherit">C</span>';
            }}
          />
        </div>
      </div>

      {/* Heading */}
      <h1 style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', fontWeight: '800', marginBottom: '1.25rem', lineHeight: '1.1', letterSpacing: '-0.02em' }}>
        <span className="gradient-text">ClarifAI</span>
        <br />
        <span style={{ color: '#6B7280', fontWeight: '400', fontSize: '0.5em', letterSpacing: '0' }}>
          Semantic Search &amp; RAG for Events
        </span>
      </h1>

      <p style={{ fontSize: '1.05rem', color: '#6B7280', maxWidth: '560px', margin: '0 auto 3rem', lineHeight: '1.75' }}>
        Upload event documents and let participants query rules, schedules, and guidelines using natural language — powered by semantic vector search.
      </p>

      {/* CTA Buttons */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '4.5rem' }}>
        <Link to="/coordinator" className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '0.95rem', borderRadius: '12px' }}>
          Coordinator Portal
        </Link>
        <Link
          to="/participant"
          className="btn btn-ghost"
          style={{ padding: '0.85rem 2rem', fontSize: '0.95rem', borderRadius: '12px' }}
        >
          Participant Portal
        </Link>
      </div>

      {/* Feature cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.25rem', textAlign: 'left' }}>
        <FeatureCard
          icon={<Database size={24} color="#6366F1" />}
          title="Endee Vector DB"
          desc="High-performance C++ vector indexing with cosine similarity search."
          delay={0}
        />
        <FeatureCard
          icon={<Brain size={24} color="#8B5CF6" />}
          title="RAG Pipeline"
          desc="Retrieval-Augmented Generation for accurate, grounded AI answers."
          delay={80}
        />
        <FeatureCard
          icon={<FileText size={24} color="#10B981" />}
          title="Multi-Format Docs"
          desc="Ingest PDF, DOCX, and TXT files with intelligent chunking."
          delay={160}
        />
        <FeatureCard
          icon={<LinkIcon size={24} color="#F59E0B" />}
          title="Source Attribution"
          desc="Every answer cites its source document for full transparency."
          delay={240}
        />
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/coordinator" element={<CoordinatorPortal />} />
          <Route path="/participant" element={<ParticipantPortal />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
