import React, { useState, useEffect } from 'react';
import { ChecklistItem } from '../types';
import { CheckCircle2, Circle, FileText, Trash2, Plus } from 'lucide-react';

const DEFAULT_ITEMS: ChecklistItem[] = [
  { id: '1', text: 'California ID / Driver\'s License', isCompleted: false, category: 'DOCUMENTS' },
  { id: '2', text: 'Social Security Card (or Number)', isCompleted: false, category: 'DOCUMENTS' },
  { id: '3', text: 'Proof of Income / Bank Statement', isCompleted: false, category: 'DOCUMENTS' },
  { id: '4', text: 'DD-214 (If Veteran)', isCompleted: false, category: 'DOCUMENTS' },
  { id: '5', text: 'Register for LA Coordinated Entry System', isCompleted: false, category: 'ACTIONS' },
  { id: '6', text: 'Apply for CalFresh (EBT)', isCompleted: false, category: 'ACTIONS' },
];

const ChecklistTracker: React.FC = () => {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState('');

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('lifeline_checklist');
    if (saved) {
      setItems(JSON.parse(saved));
    } else {
      setItems(DEFAULT_ITEMS);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('lifeline_checklist', JSON.stringify(items));
  }, [items]);

  const toggleItem = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    ));
  };

  const addItem = () => {
    if (!newItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      text: newItemText,
      isCompleted: false,
      category: 'ACTIONS'
    };
    setItems([...items, newItem]);
    setNewItemText('');
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const progress = Math.round((items.filter(i => i.isCompleted).length / items.length) * 100) || 0;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-50">
        <h2 className="text-xl font-black text-slate-800 mb-1">My Eligibility Locker</h2>
        <p className="text-sm text-slate-500 mb-6">Keep track of documents needed for housing and benefits.</p>
        
        {/* Progress Bar */}
        <div className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">
           <span>Progress</span>
           <span>{progress}% Ready</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 mb-8 shadow-inner overflow-hidden">
          <div 
            className="bg-gradient-to-r from-pink-500 to-indigo-500 h-3 rounded-full transition-all duration-700 ease-out shadow-sm" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex gap-2 mb-6">
          <input 
            type="text" 
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add custom reminder..."
            className="flex-1 p-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
          <button 
            onClick={addItem}
            className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl transition shadow-sm"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {items.map(item => (
            <div 
              key={item.id} 
              className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-300 group ${
                item.isCompleted ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-sm'
              }`}
            >
              <div 
                className="flex items-center gap-3 flex-1 cursor-pointer"
                onClick={() => toggleItem(item.id)}
              >
                {item.isCompleted ? (
                  <CheckCircle2 className="h-6 w-6 text-indigo-600 flex-shrink-0" />
                ) : (
                  <Circle className="h-6 w-6 text-slate-300 group-hover:text-indigo-400 transition flex-shrink-0" />
                )}
                <span className={`text-sm font-medium ${item.isCompleted ? 'text-indigo-400 line-through' : 'text-slate-700'}`}>
                  {item.text}
                </span>
              </div>
              <button 
                onClick={() => deleteItem(item.id)}
                className="text-slate-300 hover:text-rose-500 p-1 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100 text-sm text-amber-900 shadow-sm">
        <h3 className="font-bold flex items-center gap-2 mb-2 text-amber-700 uppercase tracking-wide text-xs">
          <FileText className="h-4 w-4" />
          Pro Tip for LA Services
        </h3>
        <p className="leading-relaxed">Always keep digital copies (photos) of your ID and SSN on your phone. Most LA housing intake centers will accept a clear photo if the original is lost, to start the process.</p>
      </div>
    </div>
  );
};

export default ChecklistTracker;