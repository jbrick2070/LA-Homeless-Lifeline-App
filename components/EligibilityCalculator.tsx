import React, { useState } from 'react';
import { UserFinancials, EligibilityResult } from '../types';
import { checkEligibilityAI } from '../services/geminiService';
import { DollarSign, Users, Loader2, Check, X, HelpCircle, Calculator } from 'lucide-react';

const EligibilityCalculator: React.FC = () => {
  const [data, setData] = useState<UserFinancials>({
    monthlyIncome: 0,
    savings: 0,
    householdSize: 1,
    isHomeless: false,
    isVeteran: false,
    hasDisability: false
  });
  
  const [results, setResults] = useState<EligibilityResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    setLoading(true);
    try {
      const jsonStr = await checkEligibilityAI(data);
      const parsed = JSON.parse(jsonStr);
      setResults(parsed);
    } catch (e) {
      console.error(e);
      // Fallback manual check if AI fails
      setResults([{
        program: "CalFresh (Manual Fallback)",
        likelyEligible: data.monthlyIncome < 1580 * data.householdSize,
        reason: "Based on approximate gross income limits.",
        link: "https://www.getcalfresh.org/"
      }]);
    } finally {
      setLoading(false);
    }
  };

  const updateData = (field: keyof UserFinancials, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-50">
        <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
          <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
             <Calculator className="h-5 w-5" />
          </div>
          Benefit Checker
        </h2>
        
        <div className="grid gap-5 mb-8">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Monthly Income ($)</label>
            <div className="relative group">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition" />
              <input
                type="number"
                value={data.monthlyIncome || ''}
                onChange={(e) => updateData('monthlyIncome', parseFloat(e.target.value) || 0)}
                className="w-full pl-9 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                placeholder="0.00"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Total Savings ($)</label>
            <div className="relative group">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition" />
              <input
                type="number"
                value={data.savings || ''}
                onChange={(e) => updateData('savings', parseFloat(e.target.value) || 0)}
                className="w-full pl-9 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Household Size</label>
            <div className="relative group">
              <Users className="absolute left-3 top-3 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition" />
              <input
                type="number"
                value={data.householdSize}
                onChange={(e) => updateData('householdSize', parseInt(e.target.value) || 1)}
                className="w-full pl-9 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                min="1"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center gap-3 p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer transition group">
              <input 
                type="checkbox" 
                checked={data.isHomeless}
                onChange={(e) => updateData('isHomeless', e.target.checked)}
                className="h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Currently experiencing homelessness</span>
            </label>
            <label className="flex items-center gap-3 p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer transition group">
              <input 
                type="checkbox" 
                checked={data.isVeteran}
                onChange={(e) => updateData('isVeteran', e.target.checked)}
                className="h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Veteran Status</span>
            </label>
            <label className="flex items-center gap-3 p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer transition group">
              <input 
                type="checkbox" 
                checked={data.hasDisability}
                onChange={(e) => updateData('hasDisability', e.target.checked)}
                className="h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Have a disability</span>
            </label>
          </div>
        </div>

        <button
          onClick={handleCheck}
          disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 rounded-xl font-bold text-lg shadow-md hover:shadow-lg hover:to-purple-500 transition-all active:scale-[0.98] flex justify-center items-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" /> : 'Check Eligibility'}
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-4 animate-in slide-in-from-bottom-6 duration-500">
          <h3 className="font-bold text-slate-500 px-1 uppercase text-xs tracking-wider">Based on your input</h3>
          {results.map((res, idx) => (
            <div key={idx} className={`p-5 rounded-2xl border-l-4 shadow-sm bg-white transition-all hover:shadow-md ${res.likelyEligible ? 'border-l-emerald-500' : 'border-l-slate-300'}`}>
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-slate-900 text-lg">{res.program}</h4>
                {res.likelyEligible ? (
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
                    <Check className="h-3 w-3 stroke-[3]" /> Likely
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-500 text-xs px-2.5 py-1 rounded-full font-bold">Unlikely</span>
                )}
              </div>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{res.reason}</p>
              {res.link && (
                 <a href={res.link} target="_blank" rel="noreferrer" className="inline-block mt-4 text-indigo-600 text-sm font-bold hover:text-indigo-700 border-b-2 border-indigo-100 hover:border-indigo-300 transition-colors">Apply Now &rarr;</a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EligibilityCalculator;