import { useState, useEffect } from 'react';
import { Calculator, DollarSign, Settings2, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [balanceCents, setBalanceCents] = useState<string>('10000');
  const [riskUSD, setRiskUSD] = useState<string>('2');
  const [entryPrice, setEntryPrice] = useState<string>('2000.00');
  const [slPrice, setSlPrice] = useState<string>('1995.00');
  
  const [contractSize, setContractSize] = useState<string>('1'); // oz per lot
  const [showSettings, setShowSettings] = useState(false);

  const [results, setResults] = useState({
    lotSize: 0,
    pips: 0,
    isBuy: true,
    tp1: 0,
    tp1_5: 0,
    tp2: 0,
  });

  useEffect(() => {
    calculateRisk();
  }, [balanceCents, riskUSD, entryPrice, slPrice, contractSize]);

  const calculateRisk = () => {
    const entry = parseFloat(entryPrice) || 0;
    const sl = parseFloat(slPrice) || 0;
    const risk = parseFloat(riskUSD) || 0;
    const contract = parseFloat(contractSize) || 1;

    const isBuy = entry >= sl;
    const priceDiff = Math.abs(entry - sl);
    const pips = priceDiff / 0.01;

    // Convert $ to Cents for Cent Account math
    const riskCents = risk * 100;
    const pipValueCents = contract * 0.01 * 100; 
    
    let lotSize = 0;
    if (pips > 0 && pipValueCents > 0) {
      lotSize = riskCents / (pips * pipValueCents);
    }

    // Calculate Take Profits based on Risk:Reward
    const tp1 = isBuy ? entry + priceDiff : entry - priceDiff;
    const tp1_5 = isBuy ? entry + (priceDiff * 1.5) : entry - (priceDiff * 1.5);
    const tp2 = isBuy ? entry + (priceDiff * 2) : entry - (priceDiff * 2);

    setResults({
      lotSize,
      pips,
      isBuy,
      tp1,
      tp1_5,
      tp2,
    });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-amber-500/30 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <header className="mb-8 text-center">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/20 to-amber-600/10 text-amber-500 mb-4 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
          >
            <Calculator size={24} strokeWidth={1.5} />
          </motion.div>
          <motion.h1 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-semibold tracking-tight text-zinc-100"
          >
            XAU/USD Risk Calculator
          </motion.h1>
          <motion.p 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-500 text-sm mt-1.5 font-medium tracking-wide uppercase"
          >
            Cent Account Edition
          </motion.p>
        </header>
        
        {/* Main Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 30 }}
          className="bg-[#111111] border border-zinc-800/80 rounded-[2rem] p-6 sm:p-8 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle background glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-amber-500/5 blur-[80px] pointer-events-none" />

          <div className="space-y-6 relative z-10">
            {/* Balance & Risk */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">Balance (Cents)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="text-zinc-500 font-mono text-sm">¢</span>
                  </div>
                  <input 
                    type="number" 
                    value={balanceCents}
                    onChange={(e) => setBalanceCents(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-800 rounded-2xl py-3 pl-9 pr-4 text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/50 transition-all shadow-inner"
                    placeholder="10000"
                  />
                </div>
                <div className="text-[11px] text-zinc-500 font-mono pl-1">
                  ≈ ${(parseFloat(balanceCents || '0') / 100).toFixed(2)}
                </div>
              </div>
              
              <div className="space-y-2.5">
                <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">Risk ($)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <DollarSign size={14} className="text-zinc-500" />
                  </div>
                  <input 
                    type="number" 
                    value={riskUSD}
                    onChange={(e) => setRiskUSD(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-800 rounded-2xl py-3 pl-9 pr-4 text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/50 transition-all shadow-inner"
                    placeholder="2"
                    step="0.1"
                  />
                </div>
                <div className="text-[11px] text-zinc-500 font-mono pl-1">
                  ≈ {parseFloat(riskUSD || '0') * 100} ¢
                </div>
              </div>
            </div>

            {/* Entry & SL */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">Entry Price</label>
                <input 
                  type="number" 
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-800 rounded-2xl py-3 px-4 text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/50 transition-all shadow-inner"
                  placeholder="2000.00"
                  step="0.01"
                />
              </div>
              <div className="space-y-2.5">
                <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">Stop Loss</label>
                <input 
                  type="number" 
                  value={slPrice}
                  onChange={(e) => setSlPrice(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-800 rounded-2xl py-3 px-4 text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/50 transition-all shadow-inner"
                  placeholder="1995.00"
                  step="0.01"
                />
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent w-full my-2" />

            {/* Results */}
            <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/20 rounded-[1.5rem] p-5 relative overflow-hidden">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl" />
              
              <div className="flex justify-between items-start relative z-10 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-amber-500/80 text-[10px] font-bold uppercase tracking-widest">Lot Size</p>
                    {results.pips > 0 && (
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${results.isBuy ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {results.isBuy ? 'BUY' : 'SELL'}
                      </span>
                    )}
                  </div>
                  <p className="text-5xl font-mono font-light text-amber-400 tracking-tighter">
                    {results.lotSize > 0 ? results.lotSize.toFixed(2) : '0.00'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Stop Loss</p>
                  <p className="text-lg text-zinc-200 font-mono">
                    {results.pips.toFixed(1)} <span className="text-zinc-500 text-xs">pips</span>
                  </p>
                </div>
              </div>

              {/* TP Targets */}
              <div className="space-y-2 relative z-10">
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Target size={12} /> Take Profit Targets
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#0a0a0a]/50 border border-zinc-800/50 rounded-xl p-2.5 text-center">
                    <p className="text-[9px] text-zinc-500 font-semibold mb-1">RR 1:1</p>
                    <p className="text-sm font-mono text-zinc-300">{results.tp1 > 0 ? results.tp1.toFixed(2) : '-'}</p>
                  </div>
                  <div className="bg-[#0a0a0a]/50 border border-zinc-800/50 rounded-xl p-2.5 text-center">
                    <p className="text-[9px] text-zinc-500 font-semibold mb-1">RR 1:1.5</p>
                    <p className="text-sm font-mono text-zinc-300">{results.tp1_5 > 0 ? results.tp1_5.toFixed(2) : '-'}</p>
                  </div>
                  <div className="bg-[#0a0a0a]/50 border border-zinc-800/50 rounded-xl p-2.5 text-center">
                    <p className="text-[9px] text-zinc-500 font-semibold mb-1">RR 1:2</p>
                    <p className="text-sm font-mono text-emerald-400/90">{results.tp2 > 0 ? results.tp2.toFixed(2) : '-'}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </motion.div>

        {/* Settings Toggle */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex justify-center"
        >
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <Settings2 size={14} />
            Advanced Settings
          </button>
        </motion.div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-[#111111] border border-zinc-800/80 rounded-2xl p-5">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-medium text-zinc-400">Contract Size (oz/lot)</label>
                    <input 
                      type="number" 
                      value={contractSize}
                      onChange={(e) => setContractSize(e.target.value)}
                      className="w-24 bg-[#0a0a0a] border border-zinc-800 rounded-xl py-2 px-3 text-zinc-100 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all text-right"
                    />
                  </div>
                  <p className="text-[10px] text-zinc-600 leading-relaxed">
                    Standard accounts use 100 oz per lot. Cent accounts typically use 1 oz per lot for XAU/USD. Adjust this if your broker uses a different contract size.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
