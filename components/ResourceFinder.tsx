import React, { useState, useEffect } from 'react';
import { findLocalResources } from '../services/geminiService';
import { Coordinates, ResourceItem } from '../types';
import { MapPin, AlertTriangle, Navigation, Loader2, Info, Utensils, Home, Stethoscope, PawPrint, Search, ChevronDown, Crosshair, X, Mic, Bookmark, WifiOff, Clock, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  userLocation: Coordinates | null;
}

// Basic type for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const ResourceFinder: React.FC<Props> = ({ userLocation }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ResourceItem[]>([]);
  const [analysisText, setAnalysisText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  // Quick Hitters State
  const [quickResults, setQuickResults] = useState<ResourceItem[]>([]);
  const [loadingQuick, setLoadingQuick] = useState(false);
  
  // Location Management
  const [customLocation, setCustomLocation] = useState<string>('');
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [tempLocationInput, setTempLocationInput] = useState('');

  // Saved Resources Management
  const [savedItems, setSavedItems] = useState<ResourceItem[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  useEffect(() => {
    // Load saved items
    const saved = localStorage.getItem('lifeline_saved_resources');
    if (saved) {
      setSavedItems(JSON.parse(saved));
    }

    // Network listeners
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => {
      setIsOffline(true);
      setShowSavedOnly(true); // Auto-switch to saved when offline
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Effect: Fetch Quick Hitters when location is available
  useEffect(() => {
    if (userLocation && !customLocation && quickResults.length === 0 && !isOffline) {
      const fetchQuick = async () => {
        setLoadingQuick(true);
        try {
          // Specific prompt to get one of each category
          const prompt = "URGENT: Find exactly 3 distinct places closest to me: 1) The nearest OPEN food pantry. 2) The nearest OPEN emergency shelter. 3) The nearest OPEN free clinic. If currently closed, find one opening within 30 minutes. Strict format.";
          const { resources } = await findLocalResources(prompt, userLocation);
          setQuickResults(resources);
        } catch (e) {
          console.warn("Quick fetch failed", e);
        } finally {
          setLoadingQuick(false);
        }
      };
      fetchQuick();
    }
  }, [userLocation, customLocation, isOffline]);

  const toggleSaveItem = (item: ResourceItem) => {
    let newSaved;
    if (savedItems.some(i => i.name === item.name)) {
      newSaved = savedItems.filter(i => i.name !== item.name);
    } else {
      newSaved = [...savedItems, item];
    }
    setSavedItems(newSaved);
    localStorage.setItem('lifeline_saved_resources', JSON.stringify(newSaved));
  };

  const isSaved = (item: ResourceItem) => savedItems.some(i => i.name === item.name);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice search not supported on this device.");
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleSearch(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  const commonNeighborhoods = [
    "Skid Row", "Downtown LA", "Hollywood", "Venice Beach", 
    "South LA", "Boyle Heights", "Van Nuys", "Long Beach", 
    "Santa Monica", "Westlake", "Compton", "Echo Park"
  ];

  const categories = [
    { 
      id: 'food', 
      label: 'Food', 
      icon: Utensils, 
      colorClass: 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100 hover:border-orange-300', 
      query: 'Free hot meals and food pantries open now' 
    },
    { 
      id: 'shelter', 
      label: 'Shelter', 
      icon: Home, 
      colorClass: 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300', 
      query: 'Emergency homeless shelter vacancies tonight' 
    },
    { 
      id: 'health', 
      label: 'Medical', 
      icon: Stethoscope, 
      colorClass: 'bg-pink-50 text-pink-600 border-pink-200 hover:bg-pink-100 hover:border-pink-300', 
      query: 'Free medical clinic and urgent care no insurance' 
    },
    { 
      id: 'pets', 
      label: 'Pet Help', 
      icon: PawPrint, 
      colorClass: 'bg-cyan-50 text-cyan-600 border-cyan-200 hover:bg-cyan-100 hover:border-cyan-300', 
      query: 'Pet friendly homeless shelter and free vet care' 
    },
  ];

  const handleSearch = async (searchQuery: string) => {
    if (isOffline) {
        setError("You are currently offline. Viewing saved resources.");
        setShowSavedOnly(true);
        return;
    }

    setLoading(true);
    setError(null);
    setResults([]);
    setAnalysisText('');
    setQuery(searchQuery); 
    setShowSavedOnly(false);
    
    try {
      const { resources, rawText } = await findLocalResources(searchQuery, userLocation, customLocation);
      setResults(resources);
      setAnalysisText(rawText);
    } catch (err) {
      setError("Unable to connect. Switched to offline mode.");
      setShowSavedOnly(true);
    } finally {
      setLoading(false);
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'FOOD': return <Utensils className="h-5 w-5" />;
      case 'SHELTER': return <Home className="h-5 w-5" />;
      case 'HEALTH': return <Stethoscope className="h-5 w-5" />;
      case 'PETS': return <PawPrint className="h-5 w-5" />;
      default: return <MapPin className="h-5 w-5" />;
    }
  };

  const getColorForType = (type: string) => {
    switch (type) {
      case 'FOOD': return 'bg-orange-100 text-orange-700';
      case 'SHELTER': return 'bg-indigo-100 text-indigo-700';
      case 'HEALTH': return 'bg-pink-100 text-pink-700';
      case 'PETS': return 'bg-cyan-100 text-cyan-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  
  const getGradientForType = (type: string) => {
    switch (type) {
        case 'FOOD': return 'from-orange-500 to-amber-500';
        case 'SHELTER': return 'from-indigo-600 to-purple-600';
        case 'HEALTH': return 'from-pink-500 to-rose-500';
        case 'PETS': return 'from-cyan-500 to-teal-500';
        default: return 'from-slate-600 to-slate-800';
    }
  };

  const getStatusColor = (status: string | undefined) => {
    if (!status) return 'bg-gray-100 text-gray-600';
    const s = status.toLowerCase();
    if (s.includes('open') && !s.includes('close')) return 'bg-emerald-100 text-emerald-700';
    if (s.includes('close')) return 'bg-rose-100 text-rose-700';
    return 'bg-amber-100 text-amber-700';
  };

  const setNeighborhood = (name: string) => {
    setCustomLocation(name);
    setShowLocationMenu(false);
  };

  const getCurrentLocationLabel = () => {
    if (customLocation) return customLocation;
    if (userLocation) return "Current Location (GPS)";
    return "Los Angeles (General)";
  };

  const displayedResults = showSavedOnly ? savedItems : results;

  return (
    <div className="space-y-6">
      {/* Offline Banner */}
      {isOffline && (
        <div className="bg-amber-900 text-white p-3 text-center text-sm font-bold flex items-center justify-center gap-2 animate-pulse sticky top-0 z-50">
            <WifiOff className="h-4 w-4" />
            Offline Mode Active - Showing Saved Items
        </div>
      )}

      {/* Quick Hitters Section (Only shows on initial load when no manual search is active) */}
      {!showSavedOnly && !query && results.length === 0 && (
          <div className="mb-2">
             <div className="flex items-center gap-2 mb-3 px-1">
                <Zap className="h-5 w-5 text-amber-500 fill-amber-500 animate-pulse" />
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest">Nearest Open Resources</h3>
             </div>
             
             {loadingQuick ? (
                <div className="space-y-2">
                   <p className="text-xs text-indigo-500 font-medium animate-pulse ml-1">Finding open places nearby... please wait.</p>
                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[1,2,3].map(i => (
                          <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse border border-slate-200"></div>
                      ))}
                   </div>
                </div>
             ) : quickResults.length > 0 ? (
                <div className="flex overflow-x-auto gap-3 pb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:overflow-visible">
                    {quickResults.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="min-w-[85%] sm:min-w-0 relative flex-1 bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex flex-col justify-between overflow-hidden group">
                            {/* Decorative Background Gradient */}
                            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${getGradientForType(item.type)} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 duration-500`}></div>
                            
                            <div className="flex justify-between items-start z-10">
                                <div className={`p-2 rounded-lg bg-gradient-to-br ${getGradientForType(item.type)} text-white shadow-sm`}>
                                    {getIconForType(item.type)}
                                </div>
                                {item.openStatus && (
                                    <span className="text-[10px] font-bold px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                        {item.openStatus.replace('STATUS:', '').replace('OPEN', 'Open').split(' ')[0]}
                                    </span>
                                )}
                            </div>
                            
                            <div className="mt-3 z-10">
                                <h4 className="font-bold text-slate-900 leading-tight truncate">{item.name}</h4>
                                <div className="flex items-center gap-1 mt-1 text-slate-500 text-xs">
                                   <MapPin className="h-3 w-3" />
                                   <span className="truncate max-w-[150px]">Nearest Available</span>
                                </div>
                            </div>

                            {item.mapUri && (
                                <a 
                                href={item.mapUri} 
                                target="_blank" 
                                rel="noreferrer"
                                className="absolute inset-0 z-20"
                                aria-label={`Navigate to ${item.name}`}
                                ></a>
                            )}
                        </div>
                    ))}
                </div>
             ) : (
                <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-200 border-dashed">
                    <p className="text-xs text-slate-400 font-medium">Enable GPS to see instant nearby help.</p>
                </div>
             )}
          </div>
      )}

      {/* Search Header */}
      <div className="bg-white p-5 rounded-2xl shadow-lg border border-indigo-50 sticky top-0 z-10">
        
        {/* Top Controls: Location & Saved Toggle */}
        <div className="flex gap-2 mb-5">
           <button 
             onClick={() => setShowLocationMenu(!showLocationMenu)}
             className="flex-1 flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition truncate group"
           >
              <MapPin className="h-4 w-4 text-indigo-500 group-hover:text-indigo-600 shrink-0" />
              <span className="font-semibold truncate text-xs sm:text-sm text-slate-800">{getCurrentLocationLabel()}</span>
              <ChevronDown className="h-4 w-4 ml-auto text-slate-400 shrink-0" />
           </button>
           
           <button
             onClick={() => setShowSavedOnly(!showSavedOnly)}
             className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition border shadow-sm ${showSavedOnly ? 'bg-indigo-100 text-indigo-900 border-indigo-200' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
           >
             <Bookmark className={`h-4 w-4 ${showSavedOnly ? 'fill-current' : ''}`} />
             <span className="hidden sm:inline">Saved</span>
             <span className="inline sm:hidden">({savedItems.length})</span>
           </button>
        </div>

           {/* Location Dropdown */}
           {showLocationMenu && (
             <div className="mb-4 p-3 bg-white border border-gray-200 rounded-xl shadow-xl relative z-20 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Location</h3>
                  <button onClick={() => setShowLocationMenu(false)}><X className="h-4 w-4 text-slate-400 hover:text-red-500" /></button>
                </div>

                <button 
                  onClick={() => setNeighborhood('')}
                  className={`flex items-center gap-2 w-full p-3 rounded-lg text-sm font-medium mb-3 transition ${!customLocation ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-slate-50 text-slate-600 border border-transparent hover:bg-slate-100'}`}
                >
                  <Crosshair className="h-4 w-4" />
                  Use My Current GPS Location
                </button>

                <div className="mb-3">
                   <div className="relative">
                      <input 
                        type="text" 
                        placeholder="Or enter city/intersection..." 
                        className="w-full p-2.5 pl-9 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                        value={tempLocationInput}
                        onChange={(e) => setTempLocationInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && tempLocationInput) {
                            setNeighborhood(tempLocationInput);
                            setTempLocationInput('');
                          }
                        }}
                      />
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                   </div>
                   {tempLocationInput && (
                      <button 
                        onClick={() => { setNeighborhood(tempLocationInput); setTempLocationInput(''); }}
                        className="mt-2 w-full py-2 bg-indigo-600 text-white text-xs font-bold rounded hover:bg-indigo-700"
                      >
                        Set Location
                      </button>
                   )}
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {commonNeighborhoods.map(name => (
                    <button
                      key={name}
                      onClick={() => setNeighborhood(name)}
                      className={`text-left px-3 py-2 rounded text-xs font-medium truncate transition ${customLocation === name ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
             </div>
           )}

        {!showSavedOnly && (
        <>
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 ml-1">Quick Categories</label>
            
            <div className="grid grid-cols-4 gap-2 mb-5">
            {categories.map((cat) => (
                <button
                key={cat.id}
                onClick={() => handleSearch(cat.query)}
                className={`flex flex-col items-center justify-center gap-2 p-2.5 rounded-2xl border transition-all active:scale-95 duration-200 ${cat.colorClass}`}
                >
                <cat.icon className="h-6 w-6" />
                <span className="text-[10px] font-bold uppercase tracking-wide text-center leading-tight">{cat.label}</span>
                </button>
            ))}
            </div>

            {/* Custom Search Input with Voice */}
            <div className="relative group">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
                placeholder="Type or ask..."
                className="w-full pl-11 pr-24 p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-all shadow-inner"
            />
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            
            <div className="absolute right-1.5 top-1.5 bottom-1.5 flex gap-1">
                <button
                onClick={startListening}
                className={`p-2 rounded-lg transition-colors ${isListening ? 'bg-rose-100 text-rose-600 animate-pulse' : 'hover:bg-slate-200 text-slate-500'}`}
                title="Voice Search"
                >
                <Mic className="h-4 w-4" />
                </button>
                <button
                onClick={() => handleSearch(query)}
                disabled={loading || !query.trim()}
                className="px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-sm font-bold hover:shadow-md disabled:opacity-50 disabled:shadow-none transition-all active:scale-95"
                >
                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : 'Go'}
                </button>
            </div>
            </div>
        </>
        )}
      </div>

      {error && (
        <div className="p-4 bg-rose-50 text-rose-700 rounded-xl flex items-center gap-3 border border-rose-100 shadow-sm mx-1">
          <AlertTriangle className="h-5 w-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Results Area */}
      <div className="space-y-6 animate-in fade-in duration-500">
        
        {/* AI Summary - Hide in Saved Mode to reduce clutter */}
        {analysisText && !showSavedOnly && (
        <div className="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm mx-1">
            <div className="flex items-center gap-2 text-indigo-800 font-bold mb-3 border-b border-indigo-50 pb-2">
            <Info className="h-5 w-5" />
            <span>Guide Notes</span>
            </div>
            <div className="prose prose-sm max-w-none text-slate-600 leading-relaxed prose-strong:text-indigo-700">
               <ReactMarkdown>{analysisText.split('PLACE:')[0]}</ReactMarkdown>
            </div>
        </div>
        )}

        {/* List Header */}
        <h3 className="text-lg font-black text-slate-800 px-2 flex items-center gap-2">
            {showSavedOnly ? <Bookmark className="h-5 w-5 text-amber-500 fill-amber-500" /> : <MapPin className="h-5 w-5 text-indigo-600" />}
            {showSavedOnly ? "Your Offline Kit" : "Verified Locations"}
        </h3>
        
        {displayedResults.length === 0 ? (
            <div className="text-center text-slate-400 py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200 mx-1">
            {showSavedOnly ? (
                <div className="flex flex-col items-center">
                    <Bookmark className="h-8 w-8 text-slate-300 mb-2" />
                    <p className="italic">No saved resources yet. <br/>Bookmark locations to access them offline!</p>
                </div>
            ) : (
                <p className="italic font-medium">
                    {loading ? "Searching..." : "Select a category above or ask me anything."}
                </p>
            )}
            </div>
        ) : (
            <div className="grid gap-4 pb-4">
            {displayedResults.map((item, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col transition-all hover:shadow-xl hover:-translate-y-1 relative group mx-1">
                <button
                   onClick={() => toggleSaveItem(item)}
                   className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 transition z-10"
                >
                    <Bookmark className={`h-5 w-5 ${isSaved(item) ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`} />
                </button>

                <div className="flex justify-between items-start mb-3 pr-8">
                    <div className={`p-2.5 rounded-xl ${getColorForType(item.type)} shadow-sm`}>
                    {getIconForType(item.type)}
                    </div>
                    {item.type && (
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide ${getColorForType(item.type)} bg-opacity-10 mr-8 border border-current border-opacity-20`}>
                        {item.type === 'PETS' ? 'Pet Friendly' : item.type}
                    </span>
                    )}
                </div>
                
                <h4 className="font-bold text-slate-900 text-lg mb-2 pr-4 leading-tight">{item.name}</h4>
                
                {/* Status Indicator */}
                {item.openStatus && (
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold mb-3 w-fit ${getStatusColor(item.openStatus)}`}>
                        <Clock className="h-3 w-3" />
                        {item.openStatus}
                    </div>
                )}

                <p className="text-sm text-slate-600 mb-4 leading-relaxed">{item.description}</p>
                
                {/* Heuristic Tags */}
                <div className="flex flex-wrap gap-2 mt-auto mb-4">
                    {item.description.toLowerCase().includes('women') && <span className="text-xs bg-pink-50 text-pink-700 px-2 py-1 rounded-md font-semibold border border-pink-100">Women Only</span>}
                    {item.description.toLowerCase().includes('youth') && <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-md font-semibold border border-amber-100">Youth Only</span>}
                    {(item.description.toLowerCase().includes('pet') || item.type === 'PETS') && <span className="text-xs bg-cyan-50 text-cyan-700 px-2 py-1 rounded-md font-semibold border border-cyan-100">Pets Allowed</span>}
                </div>
                
                {item.mapUri && (
                    <a 
                    href={item.mapUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white py-3.5 rounded-xl hover:bg-slate-800 transition font-bold shadow-md hover:shadow-lg mt-1"
                    >
                    <Navigation className="h-4 w-4" />
                    Get Directions
                    </a>
                )}
                </div>
            ))}
            </div>
        )}
      </div>

    </div>
  );
};

export default ResourceFinder;