import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Zap, Database, Brain, FileText, Link as LinkIcon } from 'lucide-react';
import CoordinatorPortal from './pages/CoordinatorPortal';
import ParticipantPortal from './pages/ParticipantPortal';
import About from './pages/About';

const styles = {
  nav: {
    background: 'rgba(10, 14, 26, 0.85)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(99, 120, 255, 0.15)',
    padding: '0 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    background: 'linear-gradient(135deg, #6378ff, #818cf8)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    boxShadow: '0 0 16px rgba(99,120,255,0.4)',
  },
  logoText: {
    fontWeight: '800',
    fontSize: '1.1rem',
    background: 'linear-gradient(135deg, #818cf8, #c7d2fe)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  navLinks: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
  },
  navLink: {
    padding: '0.45rem 1rem',
    borderRadius: '8px',
    fontSize: '0.88rem',
    fontWeight: '500',
    color: '#94a3b8',
    textDecoration: 'none',
    transition: 'all 0.2s',
    border: '1px solid transparent',
  },
  navLinkActive: {
    background: 'rgba(99, 120, 255, 0.12)',
    color: '#818cf8',
    border: '1px solid rgba(99,120,255,0.2)',
  },
};

function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      style={{ ...styles.navLink, ...(isActive ? styles.navLinkActive : {}) }}
      onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = '#e2e8f0'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}}
      onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent'; }}}
    >
      {children}
    </Link>
  );
}

function Landing() {
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '5rem 2rem 4rem', textAlign: 'center' }} className="animate-fade-in">
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(99,120,255,0.1)', border: '1px solid rgba(99,120,255,0.25)', borderRadius: '999px', padding: '6px 16px', marginBottom: '2rem', fontSize: '0.8rem', color: '#818cf8', fontWeight: '600' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulse-glow 2s ease infinite' }}></span>
        Powered by Endee Vector Database &amp; Gemini 2.5 Flash
      </div>

      <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', fontWeight: '800', marginBottom: '1.5rem', lineHeight: '1.1' }}>
        <span className="gradient-text">ClarifAI Hub</span>
        <br />
        <span style={{ color: '#94a3b8', fontWeight: '400', fontSize: '0.65em' }}>Semantic Search &amp; RAG for Events</span>
      </h1>

      <p style={{ fontSize: '1.1rem', color: '#94a3b8', maxWidth: '600px', margin: '0 auto 3rem', lineHeight: '1.7' }}>
        Upload your event documents and let participants query rules, schedules, and guidelines using natural language — powered by semantic vector search with Endee.
      </p>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '4rem' }}>
        <Link to="/coordinator" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
          Coordinator Portal
        </Link>
        <Link to="/participant" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.8rem 2rem', borderRadius: '12px', border: '1px solid rgba(99,120,255,0.3)', color: '#818cf8', background: 'transparent', fontSize: '1rem', fontWeight: '600', transition: 'all 0.2s', textDecoration: 'none' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,120,255,0.08)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
          Participant Portal
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', textAlign: 'left' }}>
        {[
          { icon: <Database size={32} color="#818cf8" />, title: 'Endee Vector DB', desc: 'High-performance C++ vector indexing with cosine similarity search.' },
          { icon: <Brain size={32} color="#f472b6" />, title: 'RAG Pipeline', desc: 'Retrieval-Augmented Generation for accurate, grounded AI answers.' },
          { icon: <FileText size={32} color="#34d399" />, title: 'Multi-Format Docs', desc: 'Ingest PDF, DOCX, and TXT files with intelligent chunking.' },
          { icon: <LinkIcon size={32} color="#fbbf24" />, title: 'Source Attribution', desc: 'Every answer cites its source document for full transparency.' },
        ].map((f, i) => (
          <div key={i} className="card" style={{ animationDelay: `${i * 80}ms` }} className="card animate-fade-in">
            <div style={{ fontSize: '1.8rem', marginBottom: '0.75rem' }}>{f.icon}</div>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: '#c7d2fe' }}>{f.title}</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.6' }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <nav style={styles.nav}>
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>
            <Zap size={18} color="#fff" />
          </div>
          <span style={styles.logoText}>ClarifAI</span>
        </Link>
        <div style={styles.navLinks}>
          <NavLink to="/coordinator">Coordinator</NavLink>
          <NavLink to="/participant">Participant</NavLink>
          <NavLink to="/about">About</NavLink>
        </div>
      </nav>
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
