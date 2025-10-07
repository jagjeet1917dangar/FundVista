"use client";

import { useState, useMemo } from 'react';
import SimpleBarChart from '@/components/SimpleBarChart';
// Import the centralized utility function
import { formatCurrency } from '@/lib/utils';

export default function SIPCalculatorUniversalPage() {
  const [amount, setAmount] = useState(5000);
  const [durationType, setDurationType] = useState('years'); // 'years' | 'months'
  const [duration, setDuration] = useState(5);
  const [annualReturn, setAnnualReturn] = useState(12); // %

  // Derived values (Calculation logic remains the same)
  const { totalInvested, maturityValue, estimatedReturns } = useMemo(() => {
    const P = Number(amount) || 0; // monthly contribution
    const n = 12; // compounding monthly
    const r = (Number(annualReturn) || 0) / 100; // as decimal
    const tYears = durationType === 'years' ? (Number(duration) || 0) : ((Number(duration) || 0) / 12);
    const months = Math.max(0, Math.round(tYears * 12));
    const i = r / n;

    // FV = P * ((1 + i)^(months) - 1) / i * (1 + i)
    const fv = i > 0
      ? P * (Math.pow(1 + i, months) - 1) / i * (1 + i)
      : P * months;

    const invested = P * months;
    const returns = fv - invested;

    return {
      totalInvested: Math.round(invested),
      maturityValue: Math.round(fv),
      estimatedReturns: Math.round(returns),
    };
  }, [amount, durationType, duration, annualReturn]);

  // Updated Card Component for a dramatic, premium look
  const card = (title, value, accentColorClass) => (
    // Card with a vibrant hover effect, sharp definition, and glass border
    <div className="rounded-2xl border-2 border-white/70 bg-white/90 p-7 shadow-[0_10px_30px_rgba(0,0,0,0.1)] transition duration-300 hover:shadow-[0_18px_50px_rgba(0,0,0,0.2)] hover:scale-[1.02] cursor-default backdrop-blur-sm">
      {/* Title is highly tracked, high contrast, and smaller */}
      <div className="text-gray-600 text-sm tracking-widest uppercase font-semibold">{title}</div>
      {/* Value is colossal and uses the accent class, formatted with utility */}
      <div className={`text-4xl md:text-5xl font-extrabold mt-2 tracking-tighter ${accentColorClass}`}>
        {formatCurrency(value)}
      </div>
    </div>
  );

  return (
    // Darker, richer background color for better contrast and depth
    <div className="relative min-h-screen bg-gray-100"> 
      
      {/* Background gradient accent - Brighter, wider glow with two colors */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_-20%,rgba(244,114,182,0.2),transparent_40%),radial-gradient(80%_60%_at_50%_120%,rgba(20,184,166,0.15),transparent_70%)]" /> 

      <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-32">
        {/* Header - Typography is aggressive and modern */}
        <div className="mb-20 text-center">
          {/* Badge is rounded, small, and sharp */}
          <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300 bg-white/70 px-4 py-1.5 text-sm font-bold text-fuchsia-700 shadow-md backdrop-blur-sm tracking-wide">
            <span>💸</span> <span className="uppercase">INSTANT FINANCIAL MODELLING</span>
          </div>
          {/* Main heading is ultra-large, with a deep gradient and tight tracking */}
          <h1 className="mt-5 bg-gradient-to-r from-indigo-700 via-fuchsia-600 to-teal-500 bg-clip-text text-6xl md:text-8xl font-black tracking-tighter text-transparent leading-none">
            Ultimate Wealth Flow
          </h1>
          {/* Subheading is light, elegant, and centralized */}
          <p className="text-gray-600 mt-6 max-w-4xl mx-auto text-xl font-light leading-relaxed">
            Instantly visualize the future of your systematic investments. Adjust your contributions, duration, and returns to **discover your potential net worth**.
          </p>
        </div>

        {/* Input + Summary layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-stretch">
          
          {/* Input Card - Extreme glassmorphism, rounded corners, and deep shadow */}
          <div className="lg:col-span-1 rounded-3xl border-2 border-white/80 bg-white/95 p-8 shadow-[0_25px_60px_rgba(0,0,0,0.15)] backdrop-blur-xl h-full transition hover:shadow-[0_30px_70px_rgba(0,0,0,0.2)]">
            <h2 className='text-3xl font-extrabold text-gray-800 mb-8 border-b-2 border-fuchsia-100 pb-4 tracking-tighter'>Investment Settings</h2>
            
            {/* Monthly Investment Amount */}
            <div className="mb-10">
              {/* Label is bold, high-contrast */}
              <label className="block text-lg font-bold text-gray-700 mb-3">Monthly Investment (₹)</label>
              <div className="relative">
                {/* Accent color for symbol */}
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-fuchsia-500 font-black">₹</span>
                <input
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  // Deep inset shadow, thick border, strong focus ring
                  className="w-full rounded-2xl border-4 border-gray-100 pl-14 pr-4 py-4 text-2xl font-bold text-gray-800 focus:outline-none focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-200 transition shadow-inner shadow-gray-200/50"
                  placeholder="5000"
                />
              </div>
              <p className="text-sm text-gray-500 mt-3">The consistent capital you contribute monthly.</p>
            </div>

            {/* Investment Duration */}
            <div className="mb-10">
              <label className="block text-lg font-bold text-gray-700 mb-3">Investment Duration</label>
              <div className="flex gap-4">
                <input
                  type="number"
                  min={0}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  // Consistent input styling
                  className="w-full rounded-2xl border-4 border-gray-100 px-4 py-4 text-2xl font-bold text-gray-800 focus:outline-none focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-200 transition shadow-inner shadow-gray-200/50"
                  placeholder="5"
                />
                {/* Custom 3D toggle buttons - using teal as the primary button color */}
                <div className="inline-flex rounded-2xl border-2 border-teal-100 p-1.5 shadow-lg bg-teal-50/70">
                  <button
                    onClick={() => setDurationType('years')}
                    // Active state with background color and shadow
                    className={`px-5 py-3 text-base font-extrabold rounded-xl transition-all duration-200 ${durationType==='years' 
                      ? 'bg-teal-600 text-white shadow-xl shadow-teal-300/50' 
                      : 'text-gray-700 hover:bg-white/50 active:shadow-inner active:shadow-gray-300'}`}
                  >Years</button>
                  <button
                    onClick={() => setDurationType('months')}
                    // Inactive state with hover/active press effects
                    className={`px-5 py-3 text-base font-extrabold rounded-xl transition-all duration-200 ${durationType==='months' 
                      ? 'bg-teal-600 text-white shadow-xl shadow-teal-300/50' 
                      : 'text-gray-700 hover:bg-white/50 active:shadow-inner active:shadow-gray-300'}`}
                  >Months</button>
                </div>
              </div>
            </div>

            {/* Expected Annual Return */}
            <div className="mb-4">
              <label className="block text-lg font-bold text-gray-700 mb-3">Expected Annual Return (%)</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={annualReturn}
                  onChange={(e) => setAnnualReturn(Number(e.target.value))}
                  // Consistent input styling
                  className="w-full rounded-2xl border-4 border-gray-100 pl-4 pr-16 py-4 text-2xl font-bold text-gray-800 focus:outline-none focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-200 transition shadow-inner shadow-gray-200/50"
                  placeholder="12"
                />
                {/* Accent color for symbol */}
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-fuchsia-500 font-black">%</span>
              </div>
              <p className="text-sm text-gray-500 mt-3">The assumed annual growth rate of your investment.</p>
            </div>

            {/* Tips / Badges - Highly defined, pill-shaped badges */}
            <div className="mt-12 flex flex-wrap gap-3 pt-6 border-t-2 border-fuchsia-100">
              <span className="rounded-full bg-indigo-100 text-indigo-800 text-sm font-bold px-4 py-2 shadow-lg">✨ Compounding Effect</span>
              <span className="rounded-full bg-teal-100 text-teal-800 text-sm font-bold px-4 py-2 shadow-lg">⏳ Long-Term Vision</span>
            </div>
          </div>

          {/* Summary + Chart */}
          <div className="lg:col-span-2 space-y-12">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {/* Distinct, high-impact gradient and text styles */}
              {card('Total Investment', totalInvested, 'text-indigo-700')}
              {card('Estimated Wealth Gain', estimatedReturns, 'text-teal-700')}
              {/* The ultimate value gets the most dramatic styling */}
              {card('Total Future Value', maturityValue, 'bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-fuchsia-600')}
            </div>
            
            {/* Chart Container - Premium look with intense glow and sharp box */}
            <div className="relative">
              {/* Intense glow effect */}
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-fuchsia-400 via-indigo-400 to-teal-400 blur-2xl opacity-40" />
              
              <div className="relative rounded-3xl border-2 border-white/90 bg-white/95 p-10 shadow-[0_25px_60px_rgba(0,0,0,0.15)] backdrop-blur-xl">
                <div className="flex items-center justify-between mb-8 border-b-2 border-gray-100 pb-4">
                  <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Growth Visualization</h2>
                  <span className="text-base text-gray-500 font-medium">Monthly $n=12$</span>
                </div>
                {/* SimpleBarChart needs to be present and responsive */}
                <SimpleBarChart invested={totalInvested} maturity={maturityValue} />
                <div className="text-sm text-gray-500 mt-8 pt-5 border-t border-gray-100">
                  Formula: $FV = P \times [((1 + i)^n - 1) / i] \times (1 + i)$, where $i = r/n$
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}