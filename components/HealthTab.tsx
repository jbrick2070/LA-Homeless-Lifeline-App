import React from 'react';
import { Heart, Phone, ShieldPlus, MapPin } from 'lucide-react';

const HealthTab: React.FC = () => {
  return (
    <div className="space-y-6">
      
      {/* Crisis Banner */}
      <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 shadow-sm">
        <h3 className="text-rose-700 font-black text-lg mb-3 flex items-center gap-2">
          <Phone className="h-5 w-5 animate-pulse" /> Immediate Help
        </h3>
        <div className="grid grid-cols-1 gap-3">
          <a href="tel:988" className="bg-white p-3.5 rounded-xl border border-rose-100 text-rose-600 font-bold text-center shadow-sm hover:bg-rose-500 hover:text-white transition-all">
            Call 988 (Suicide & Crisis)
          </a>
          <a href="tel:211" className="bg-white p-3.5 rounded-xl border border-rose-100 text-rose-600 font-bold text-center shadow-sm hover:bg-rose-500 hover:text-white transition-all">
            Call 211 (LA County Info)
          </a>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-50">
        <h2 className="text-xl font-black text-slate-800 mb-5 flex items-center gap-3">
           <div className="p-2 bg-pink-100 rounded-lg text-pink-600">
             <Heart className="h-5 w-5" /> 
           </div>
           Free Healthcare
        </h2>
        
        <div className="space-y-5">
          <div className="p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-100">
             <h4 className="font-bold text-rose-900 mb-1">Medi-Cal Expansion</h4>
             <p className="text-sm text-rose-800 mb-3 leading-relaxed">
               Full-scope Medi-Cal is now available to eligible Californians regardless of immigration status.
             </p>
             <a href="https://www.coveredca.com/" target="_blank" rel="noreferrer" className="inline-block text-xs bg-white text-rose-600 px-3 py-1.5 rounded-md font-bold shadow-sm hover:shadow">
               Check Enrollment &rarr;
             </a>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h4 className="font-bold text-slate-800 mb-2">Find an FQHC (Free Clinic)</h4>
            <p className="text-sm text-slate-500 mb-4">
              Federally Qualified Health Centers provide care regardless of ability to pay.
            </p>
            <a 
              href="https://findahealthcenter.hrsa.gov/" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center justify-center w-full p-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition"
            >
              <MapPin className="h-4 w-4 mr-2" />
              Locate Nearest Clinic
            </a>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-50">
        <h2 className="text-xl font-black text-slate-800 mb-5 flex items-center gap-3">
           <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
             <ShieldPlus className="h-5 w-5" /> 
           </div>
           Substance Use
        </h2>
        <ul className="space-y-4 text-sm text-slate-600">
           <li className="flex gap-4 items-start">
             <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0"></span>
             <span><strong className="text-indigo-900 block mb-1">SAPC Helpline</strong> LA County Substance Abuse Prevention and Control. Call (844) 804-7500 for screening.</span>
           </li>
           <li className="flex gap-4 items-start">
             <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0"></span>
             <span><strong className="text-indigo-900 block mb-1">Harm Reduction</strong> Ask the finder above for "Needle exchange" or "Narcan distribution" for safe locations.</span>
           </li>
        </ul>
      </div>
    </div>
  );
};

export default HealthTab;