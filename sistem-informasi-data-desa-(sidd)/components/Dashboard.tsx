
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Users, Home, BookOpen, Utensils, Sparkles, Loader2, RefreshCcw, Database } from 'lucide-react';
import { fetchVillageHistory } from '../services/googleSheetsService';
import { analyzeVillageData } from '../services/geminiService';
import { VillageData, AnalysisResult } from '../types';

const Dashboard: React.FC = () => {
  const [history, setHistory] = useState<VillageData[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    const data = await fetchVillageHistory();
    setHistory(data);
    setIsLoading(false);
    
    if (data.length > 0) {
      handleAnalyze(data[0]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAnalyze = async (data: VillageData) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeVillageData(data);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="animate-spin text-emerald-500" size={40} />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-center space-y-4 bg-white rounded-3xl border border-dashed border-slate-300 p-8">
        <Database size={48} className="text-slate-300" />
        <div>
          <h3 className="text-xl font-bold text-slate-900">Belum Ada Data</h3>
          <p className="text-slate-500 max-w-xs mx-auto mt-1">Silakan masukkan data desa melalui menu Input Data untuk melihat dashboard.</p>
        </div>
      </div>
    );
  }

  const current = history[0];

  const chartData = [
    { name: 'Penduduk', value: current.jumlahPenduduk, color: '#10b981' },
    { name: 'KK', value: current.jumlahRumahTangga, color: '#3b82f6' },
    { name: 'Anak', value: current.jumlahAnak017, color: '#f59e0b' },
    { name: 'Remaja Putri', value: current.jumlahRemajaPutri, color: '#ec4899' },
  ];

  const StatCard = ({ title, value, icon: Icon, colorClass, subtext }: any) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start gap-4">
      <div className={`p-3 rounded-2xl ${colorClass}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h4 className="text-2xl font-bold text-slate-900 mt-1">{value}</h4>
        {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Dashboard {current.namaDesa}</h2>
          <p className="text-slate-500 mt-1">Gambaran umum perkembangan dan demografi desa terkini.</p>
        </div>
        <button 
          onClick={loadData}
          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
        >
          <RefreshCcw size={20} />
          <span>Refresh Data</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Penduduk" 
          value={current.jumlahPenduduk?.toLocaleString() || 0} 
          icon={Users} 
          colorClass="bg-emerald-50 text-emerald-600"
          subtext="Jiwa Terdaftar"
        />
        <StatCard 
          title="Rumah Tangga" 
          value={current.jumlahRumahTangga?.toLocaleString() || 0} 
          icon={Home} 
          colorClass="bg-blue-50 text-blue-600"
          subtext="Kepala Keluarga"
        />
        <StatCard 
          title="Lembaga PAUD" 
          value={current.jumlahLembagaPaud || 0} 
          icon={BookOpen} 
          colorClass="bg-amber-50 text-amber-600"
          subtext={`${current.jumlahGuruPaud || 0} Guru Aktif`}
        />
        <StatCard 
          title="Pekarangan" 
          value={`${current.jumlahPemanfaatanPekarangan || 0}%`} 
          icon={Utensils} 
          colorClass="bg-rose-50 text-rose-600"
          subtext="Pemanfaatan Pangan"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <TrendingUp size={22} className="text-emerald-500" />
            Distribusi Populasi
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl shadow-emerald-900/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-700">
            <Sparkles size={160} />
          </div>
          
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-emerald-500 rounded-lg">
                <Sparkles size={20} className="text-white" />
              </div>
              <h3 className="font-bold text-lg">AI Village Analysis</h3>
            </div>

            {isAnalyzing ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="animate-spin text-emerald-400" size={32} />
                <p className="text-emerald-200 text-sm animate-pulse">Gemini sedang menganalisis data desa...</p>
              </div>
            ) : analysis ? (
              <div className="flex-1 space-y-6 overflow-y-auto pr-2">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300 text-sm font-semibold uppercase tracking-wider">Health Score</span>
                  <span className="text-3xl font-black text-white">{analysis.healthScore}/100</span>
                </div>
                
                <div className="w-full bg-emerald-800/50 rounded-full h-2">
                  <div 
                    className="bg-emerald-400 h-2 rounded-full transition-all duration-1000" 
                    style={{ width: `${analysis.healthScore}%` }}
                  />
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-emerald-300 text-xs uppercase tracking-widest">Kesimpulan AI</h4>
                  <p className="text-sm leading-relaxed text-emerald-50">
                    {analysis.summary}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-emerald-300 text-xs uppercase tracking-widest">Rekomendasi Utama</h4>
                  <ul className="space-y-2">
                    {analysis.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-3 text-sm text-emerald-50 bg-white/5 p-3 rounded-xl border border-white/5">
                        <span className="flex-shrink-0 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-bold">
                          {i + 1}
                        </span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-emerald-200 text-sm">Belum ada analisis untuk data ini.</p>
                <button 
                  onClick={() => handleAnalyze(current)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all"
                >
                  Jalankan Analisis
                </button>
              </div>
            )}
            
            <p className="mt-8 text-[10px] text-emerald-400 uppercase tracking-widest font-bold">Powered by Gemini 3.0 Flash</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
