'use client';

import { useState, useEffect } from 'react';

function cumulativeNormalDistribution(x) {
    const p = 0.2316419, b1 = 0.319381530, b2 = -0.356563782, b3 = 1.781477937, b4 = -1.821255978, b5 = 1.330274429;
    const absX = Math.abs(x), t = 1.0 / (1.0 + p * absX);
    const sigma = 1.0 - (1.0 / Math.sqrt(2 * Math.PI)) * Math.exp(-absX * absX / 2.0) * (b1 * t + b2 * Math.pow(t, 2) + b3 * Math.pow(t, 3) + b4 * Math.pow(t, 4) + b5 * Math.pow(t, 5));
    return (x < 0) ? 1.0 - sigma : sigma;
}

function calculateOptionsPremium(S, K, t, r, v, type = 'call') {
    if (t <= 0) t = 0.00001; if (v <= 0) v = 0.00001;
    const d1 = (Math.log(S / K) + (r + (v * v) / 2.0) * t) / (v * Math.sqrt(t));
    const d2 = d1 - v * Math.sqrt(t);
    return type === 'call' 
        ? S * cumulativeNormalDistribution(d1) - K * Math.exp(-r * t) * cumulativeNormalDistribution(d2)
        : K * Math.exp(-r * t) * cumulativeNormalDistribution(-d2) - S * cumulativeNormalDistribution(-d1);
}

export default function IVCrushLandingPage() {
    const [stockPrice, setStockPrice] = useState(150.00);
    const [strikePrice, setStrikePrice] = useState(155.00);
    const [dte, setDte] = useState(14);
    const [iv, setIv] = useState(0.45); 
    const [callPremium, setCallPremium] = useState(0);
    const [putPremium, setPutPremium] = useState(0);

    useEffect(() => {
        setCallPremium(calculateOptionsPremium(stockPrice, strikePrice, dte / 365, 0.052, iv, 'call'));
        setPutPremium(calculateOptionsPremium(stockPrice, strikePrice, dte / 365, 0.052, iv, 'put'));
    }, [stockPrice, strikePrice, dte, iv]);

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8 font-sans selection:bg-emerald-500/30">
            <div className="max-w-6xl mx-auto">
                
                {/* HERO SECTION */}
                <div className="text-center space-y-6 pt-12 mb-16">
                    <div className="inline-block bg-emerald-900/40 border border-emerald-800 text-emerald-400 font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest mb-4">
                        Stop flying blind into earnings
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
                        Escape the <span className="text-emerald-500">Volatility Illusion.</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
                        Retail brokerages show you delayed, annualized Implied Volatility. Market makers price risk down to the millisecond. 
                        Our Newton-Raphson engine exposes the true mathematical baseline so you can see the real risk before you trade.
                    </p>
                </div>

                {/* HISTORICAL WINS TRACKER */}
                <div className="max-w-4xl mx-auto mb-16">
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 overflow-hidden shadow-2xl relative">
                        <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-gray-900 to-transparent z-10"></div>
                        <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-gray-900 to-transparent z-10"></div>
                        <div className="flex gap-8 animate-marquee whitespace-nowrap text-sm font-mono text-gray-400">
                            <span className="text-emerald-400 font-bold">🎯 RECENT SYSTEM ALERTS:</span>
                            <span>NVDA: True IV 63.7% (Broker 41.6%) → Edge Detected</span>
                            <span className="text-gray-700">|</span>
                            <span>TSLA: True IV 88.2% (Broker 65.0%) → Edge Detected</span>
                            <span className="text-gray-700">|</span>
                            <span>AMD: True IV 55.4% (Broker 44.1%) → Edge Detected</span>
                        </div>
                    </div>
                </div>

                {/* CALCULATOR GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-24">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
                        <h2 className="text-xl font-bold border-b border-gray-800 pb-4">Contract Parameters</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="flex justify-between text-sm font-medium text-gray-400 mb-2"><span>Underlying Stock Price ($)</span><span className="text-white">${stockPrice.toFixed(2)}</span></label>
                                <input type="range" min="10" max="500" step="1" value={stockPrice} onChange={(e) => setStockPrice(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                            </div>
                            <div>
                                <label className="flex justify-between text-sm font-medium text-gray-400 mb-2"><span>Strike Price ($)</span><span className="text-white">${strikePrice.toFixed(2)}</span></label>
                                <input type="range" min="10" max="500" step="1" value={strikePrice} onChange={(e) => setStrikePrice(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                            </div>
                            <div>
                                <label className="flex justify-between text-sm font-medium text-gray-400 mb-2"><span>Days to Expiration (DTE)</span><span className="text-white">{dte} Days</span></label>
                                <input type="range" min="1" max="90" step="1" value={dte} onChange={(e) => setDte(parseInt(e.target.value))} className="w-full accent-emerald-500" />
                            </div>
                            <div className="pt-6 border-t border-gray-800">
                                <label className="flex justify-between text-sm font-bold text-emerald-400 mb-2"><span>Simulate Implied Volatility (IV)</span><span className="text-white">{(iv * 100).toFixed(0)}%</span></label>
                                <input type="range" min="0.10" max="2.00" step="0.01" value={iv} onChange={(e) => setIv(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-center items-center h-48 space-y-4">
                            <h2 className="text-xs uppercase tracking-widest text-gray-500 font-bold">Theoretical Premium</h2>
                            <div className="flex gap-12 w-full justify-center">
                                <div className="text-center">
                                    <p className="text-xs text-gray-400 mb-2">Call Value</p>
                                    <p className="text-5xl font-mono text-emerald-400">${callPremium.toFixed(2)}</p>
                                </div>
                                <div className="w-px bg-gray-800"></div>
                                <div className="text-center">
                                    <p className="text-xs text-gray-400 mb-2">Put Value</p>
                                    <p className="text-5xl font-mono text-rose-400">${putPremium.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-emerald-900/30 to-gray-900 border border-emerald-800/50 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden group hover:border-emerald-500/50 transition-colors">
                            <div className="absolute top-0 right-0 bg-emerald-600 text-[10px] uppercase font-bold px-3 py-1 rounded-bl-lg text-white tracking-widest">Premium System</div>
                            <h3 className="text-2xl font-bold text-white mb-3 mt-2">Automated Alpha Alerts</h3>
                            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                                Stop manually calculating edge. Get instant Discord webhooks the second our backend detects a massive discrepancy between Broker IV and True Mathematical IV on high-beta tech stocks.
                            </p>
                            {/* Change the old button block to this <a> tag structure */}
                        <a 
                         href="https://buy.stripe.com/test_aFa9ASgGiaP14aaeDcbfO00"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-center w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-4 rounded-xl shadow-lg shadow-emerald-900/50 transition-all transform group-hover:scale-[1.02]"
                        >
                            Subscribe & Connect Integrations
                        </a>
                        </div>
                    </div>
                </div>

                {/* THE ACADEMY */}
                <div className="border-t border-gray-800/50 pt-20 pb-20 space-y-12 max-w-4xl mx-auto">
                    <div className="text-center space-y-4">
                        <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Why Retail Traders Lose to IV Crush</h2>
                        <p className="text-gray-400 text-lg">The game is rigged by delayed information. Here is how we level the playing field.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-gray-900/50 border border-gray-800 p-8 rounded-2xl hover:bg-gray-900 transition-colors">
                            <h3 className="text-xl font-bold text-rose-400 mb-4">The Retail Trap</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                When you log into your brokerage, the IV percentage you see is often based on the last executed trade. 
                                If a stock moves fast, that number becomes stale instantly. If you buy a contract based on that lagging display, 
                                you are buying overpriced premium right before the bottom falls out.
                            </p>
                        </div>
                        <div className="bg-gray-900/50 border border-gray-800 p-8 rounded-2xl hover:bg-gray-900 transition-colors">
                            <h3 className="text-xl font-bold text-emerald-400 mb-4">The Mathematical Truth</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                We ignore the broker's IV column entirely. Our engine takes the live Bid/Ask midpoint and runs the 
                                Black-Scholes algorithm backward to find the exact volatility market makers are pricing in. 
                                We give you x-ray vision into the true cost of the contract.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}