import React, { useState, useEffect } from 'react';
import { Map, ClipboardList, DollarSign, HeartPulse, Menu, Clock, X, Trash2, ShieldAlert } from 'lucide-react';
import ResourceFinder from './components/ResourceFinder';
import ChecklistTracker from './components/ChecklistTracker';
import EligibilityCalculator from './components/EligibilityCalculator';
import HealthTab from './components/HealthTab';
import { TabType, Coordinates } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('FINDER');
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // Location Setup
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Location permission denied or unavailable", error);
        }
      );
    }

    // Clock Setup
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure? This will delete all saved offline locations and checklist items.")) {
      localStorage.removeItem('lifeline_saved_resources');
      localStorage.removeItem('lifeline_checklist');
      window.location.reload();
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'FINDER':
        return <ResourceFinder userLocation={location} />;
      case 'CHECKLIST':
        return <ChecklistTracker />;
      case 'ELIGIBILITY':
        return <EligibilityCalculator />;
      case 'HEALTH':
        return <HealthTab />;
      default:
        return <ResourceFinder userLocation={location} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden border-x border-slate-200 relative">
      
      {/* Settings Modal */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-white/20">
            
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-indigo-900 via-purple-800 to-indigo-900 text-white flex justify-between items-center">
              <div>
                <h2 className="font-black text-xl tracking-tight">App Menu</h2>
                <p className="text-indigo-200 text-xs font-medium">Settings & Information</p>
              </div>
              <button 
                onClick={() => setIsMenuOpen(false)} 
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                <h3 className="font-bold text-indigo-900 flex items-center gap-2 mb-2">
                  <ShieldAlert className="h-5 w-5 text-indigo-600" />
                  Privacy & Safety
                </h3>
                <p className="text-sm text-indigo-700 leading-relaxed">
                  Your location data stays on your device. We use AI to find public resources. Always verify safety before visiting new locations at night.
                </p>
              </div>

              <button 
                onClick={handleClearData}
                className="w-full flex items-center gap-4 p-4 bg-white border-2 border-slate-100 hover:border-rose-200 hover:bg-rose-50 rounded-2xl group transition-all"
              >
                <div className="p-3 bg-rose-100 text-rose-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <h4 className="font-bold text-slate-800 group-hover:text-rose-700">Clear App Data</h4>
                  <p className="text-xs text-slate-400">Remove saved places & checklists</p>
                </div>
              </button>

              <div className="pt-2">
                 <p className="text-center text-xs text-slate-400 font-medium">LA Lifeline v1.0 • Built for Los Angeles</p>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Header - LA Sunset Gradient */}
      <header className="bg-gradient-to-br from-indigo-900 via-purple-800 to-rose-500 text-white p-6 pb-8 rounded-b-3xl shadow-xl relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-pink-100">LA Lifeline</h1>
            <p className="text-indigo-100 text-xs font-medium tracking-wide mb-1 uppercase opacity-90">Los Angeles Resource Grid</p>
            
            {/* Live Time Display */}
            <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-mono text-white mt-2 border border-white/10 shadow-sm">
              <Clock className="h-3 w-3 text-pink-300" />
              <span>{formatDate(currentTime)} <span className="text-pink-300 mx-1">|</span> {formatTime(currentTime)}</span>
            </div>
          </div>
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="h-10 w-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-lg hover:bg-white/20 transition cursor-pointer"
          >
            <Menu className="h-5 w-5 text-white" />
          </button>
        </div>
        
        {/* Connection Status Indicator */}
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-indigo-100 mt-2 pl-1">
           <span className={`h-2 w-2 rounded-full shadow-sm ${location ? 'bg-emerald-400 animate-pulse' : 'bg-orange-400'}`}></span>
           {location ? 'GPS Active' : 'GPS Offline'}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 -mt-4 relative z-0 pb-24">
         {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-indigo-50 pb-safe pt-2 px-6 max-w-md mx-auto z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center mb-2">
          <button 
            onClick={() => setActiveTab('FINDER')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === 'FINDER' ? 'text-indigo-600 bg-indigo-50 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Map className={`h-6 w-6 ${activeTab === 'FINDER' ? 'fill-indigo-200' : ''}`} />
            <span className="text-[10px] font-bold">Find</span>
          </button>
          
          <button 
             onClick={() => setActiveTab('ELIGIBILITY')}
             className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === 'ELIGIBILITY' ? 'text-purple-600 bg-purple-50 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <DollarSign className={`h-6 w-6 ${activeTab === 'ELIGIBILITY' ? 'fill-purple-200' : ''}`} />
            <span className="text-[10px] font-bold">Money</span>
          </button>

          <button 
             onClick={() => setActiveTab('CHECKLIST')}
             className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === 'CHECKLIST' ? 'text-pink-600 bg-pink-50 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <ClipboardList className={`h-6 w-6 ${activeTab === 'CHECKLIST' ? 'fill-pink-200' : ''}`} />
            <span className="text-[10px] font-bold">Docs</span>
          </button>

          <button 
             onClick={() => setActiveTab('HEALTH')}
             className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === 'HEALTH' ? 'text-rose-600 bg-rose-50 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <HeartPulse className={`h-6 w-6 ${activeTab === 'HEALTH' ? 'fill-rose-200' : ''}`} />
            <span className="text-[10px] font-bold">Health</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;