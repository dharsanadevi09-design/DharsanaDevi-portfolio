import React, { useEffect, useState } from 'react';
import { PortfolioData } from './types';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Consultation from './components/Consultation';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';

type ViewState = 'portfolio' | 'login' | 'admin' | 'talk';

// Backend API URL
const API_BASE_URL = 'http://localhost:3001/api';

const App: React.FC = () => {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>('portfolio');

  // 1. Fetch Portfolio Data from Database on Load
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/portfolio`);
        if (!response.ok) throw new Error("Failed to connect to backend server.");
        const content = await response.json();
        setData(content);
      } catch (err) {
        console.error("Database Connection Error:", err);
        setError("Database is offline. Please ensure the backend server is running.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // 2. Animation Observer for "Reveal" effect on scroll
  useEffect(() => {
    if (!loading && view === 'portfolio') {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      }, { threshold: 0.1 });

      const elements = document.querySelectorAll('.reveal');
      elements.forEach((el) => observer.observe(el));

      return () => observer.disconnect();
    }
  }, [loading, view]);

  // 3. Permanent Save Function (Updates db.json via Backend)
  const handleUpdateData = async (newData: PortfolioData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });

      if (response.ok) {
        setData(newData);
        alert("Portfolio successfully updated in Database!");
      } else {
        throw new Error("Failed to save data.");
      }
    } catch (err) {
      console.error("Save Error:", err);
      alert("Error saving data. Check if server is active.");
    }
  };

  // 4. Smooth Scrolling Logic
  const scrollToSection = (id: string) => {
      const el = document.getElementById(id);
      if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
      }
  };

  // Loading State UI
  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-neutral-800 border-t-white rounded-full animate-spin mb-4"></div>
        <p className="uppercase tracking-widest animate-pulse font-bold font-mono">Loading Database...</p>
      </div>
    );
  }

  // Error State UI
  if (error || !data) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-bold mb-4 text-white border-b border-white pb-2 uppercase tracking-tighter">System Error</h1>
        <p className="text-neutral-500 font-mono mb-6">{error}</p>
        <button onClick={() => window.location.reload()} className="bg-white text-black px-8 py-3 uppercase font-bold hover:bg-neutral-200 transition-all rounded-full">
            Retry Connection
        </button>
      </div>
    );
  }

  // View: Admin Panel
  if (view === 'admin') {
    return (
      <AdminPanel 
        data={data} 
        onSave={handleUpdateData} 
        onLogout={() => setView('portfolio')} 
      />
    );
  }

  // View: Let's Talk (Consultation Page)
  if (view === 'talk') {
    return (
      <div className="min-h-screen bg-neutral-950">
        <Consultation 
            data={data} 
            onBack={() => setView('portfolio')}
        />
      </div>
    );
  }

  // Main Portfolio View (Default)
  return (
    <div className="bg-black text-slate-300 font-sans min-h-screen selection:bg-white/30 selection:text-white relative overflow-x-hidden">
      
      {/* Login Modal Overlay */}
      {view === 'login' && (
        <Login 
          onLogin={(success) => {
            if (success) setView('admin');
          }} 
          onCancel={() => setView('portfolio')} 
        />
      )}

      {/* Navigation Header */}
      <Navigation 
        logoUrl={data.headerLogo} 
        onNavigate={(v, s) => {
          setView(v);
          if (s) {
              // Smooth scroll after a slight delay to ensure view is portfolio
              setTimeout(() => scrollToSection(s), 100);
          }
        }} 
      />

      <main>
        {/* Hero Section */}
        <Hero 
            data={data} 
            onServicesClick={() => scrollToSection('services')} 
            onConsultationClick={() => setView('talk')}
        />
        
        {/* Main Content Sections */}
        <About data={data} />
        <Services data={data} />
        <Skills data={data} />
        <Experience data={data} />
        <Contact data={data} />
      </main>

      {/* Footer Section */}
      <Footer 
        data={data} 
        onOpenAdmin={() => setView('login')} 
        onNavigate={(v, s) => {
            if(s) scrollToSection(s);
        }}
      />
    </div>
  );
};

export default App;