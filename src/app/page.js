'use client';

import { useState, useEffect } from 'react';

// ==========================================
// PURE MATH ENGINE (Client-Side)
// ==========================================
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

export default function IVCrushVisualizer() {
    // State variables for the interactive inputs
    const [stockPrice, setStockPrice] = useState(150.00);
    const [strikePrice, setStrikePrice] = useState(155.00);
    const [dte, setDte] = useState(14);
    const [iv, setIv] = useState(0.45); // 45% default
    const riskFreeRate = 0.052; // Static 5.2% for V1

    const [callPremium, setCallPremium] = useState(0);
    const [putPremium, setPutPremium] = useState(0);

    // Re-calculate premiums instantly whenever a user moves a slider
    useEffect(() => {
        const call = calculateOptionsPremium(stockPrice, strikePrice, dte / 365, riskFreeRate, iv, 'call');
        const put = calculateOptionsPremium(stockPrice, strikePrice, dte / 365, riskFreeRate, iv, 'put');
        setCallPremium(call);
        setPutPremium(put);
    }, [stockPrice, strikePrice, dte, iv]);

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 p-8 font-sans">
            <div className="max-w-5xl mx-auto space-y-12">
                
                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                        IV Crush <span className="text-emerald-500">Calculator</span>
                    </h1>
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                        Model exact theoretical options premiums before earnings announcements. 
                        Drag the Implied Volatility slider to simulate the exact impact of IV Crush on your contracts.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Control Panel */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-6">
                        <h2 className="text-xl font-bold border-b border-gray-800 pb-2">Contract Parameters</h2>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="flex justify-between text-sm font-medium text-gray-400 mb-1">
                                    <span>Underlying Stock Price ($)</span>
                                    <span className="text-white">${stockPrice.toFixed(2)}</span>
                                </label>
                                <input type="range" min="10" max="500" step="1" value={stockPrice} onChange={(e) => setStockPrice(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                            </div>

                            <div>
                                <label className="flex justify-between text-sm font-medium text-gray-400 mb-1">
                                    <span>Strike Price ($)</span>
                                    <span className="text-white">${strikePrice.toFixed(2)}</span>
                                </label>
                                <input type="range" min="10" max="500" step="1" value={strikePrice} onChange={(e) => setStrikePrice(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                            </div>

                            <div>
                                <label className="flex justify-between text-sm font-medium text-gray-400 mb-1">
                                    <span>Days to Expiration (DTE)</span>
                                    <span className="text-white">{dte} Days</span>
                                </label>
                                <input type="range" min="1" max="90" step="1" value={dte} onChange={(e) => setDte(parseInt(e.target.value))} className="w-full accent-emerald-500" />
                            </div>

                            <div className="pt-4 border-t border-gray-800">
                                <label className="flex justify-between text-sm font-bold text-emerald-400 mb-1">
                                    <span>Simulate Implied Volatility (IV)</span>
                                    <span className="text-white">{(iv * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" min="0.10" max="2.00" step="0.01" value={iv} onChange={(e) => setIv(parseFloat(e.target.value))} className="w-full accent-emerald-500" />
                            </div>
                        </div>
                    </div>

                    {/* Output Dashboard & Upsell */}
                    <div className="space-y-6">
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-center items-center h-48 space-y-4">
                            <h2 className="text-sm uppercase tracking-widest text-gray-500 font-bold">Theoretical Premium</h2>
                            <div className="flex gap-8 w-full justify-center">
                                <div className="text-center">
                                    <p className="text-xs text-gray-400 mb-1">Call Value</p>
                                    <p className="text-4xl font-mono text-emerald-400">${callPremium.toFixed(2)}</p>
                                </div>
                                <div className="w-px bg-gray-800"></div>
                                <div className="text-center">
                                    <p className="text-xs text-gray-400 mb-1">Put Value</p>
                                    <p className="text-4xl font-mono text-rose-400">${putPremium.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Premium Upsell Container */}
                        <div className="bg-gradient-to-br from-emerald-900/40 to-gray-900 border border-emerald-900/50 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 bg-emerald-600 text-xs font-bold px-3 py-1 rounded-bl-lg text-white">PRO</div>
                            <h3 className="text-xl font-bold text-white mb-2">Automated Alpha Alerts</h3>
                            <p className="text-sm text-gray-400 mb-4">
                                Stop manually calculating edge. Get instant Discord webhooks the second our backend detects a &gt;5% discrepancy between Broker IV and True Mathematical IV on high-beta tech stocks.
                            </p>
                            <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                                Upgrade & Connect Discord Webhook
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}