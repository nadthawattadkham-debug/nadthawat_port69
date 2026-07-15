import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell 
} from 'recharts';
import { BarChart3, LineChart as LineIcon, Activity, Plus, TrendingUp, Info } from 'lucide-react';
import { CustomChartDataPoint } from '../types';

interface StatsChartProps {
  chartData: CustomChartDataPoint[];
  isDarkMode: boolean;
}

type ChartType = 'bar' | 'line' | 'area';

export default function StatsChart({ chartData = [], isDarkMode }: StatsChartProps) {
  const [chartType, setChartType] = useState<ChartType>('bar');

  if (chartData.length === 0) return null;

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={`p-4 rounded-xl border shadow-xl text-xs space-y-1.5 ${
          isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
        }`}>
          <p className="font-extrabold font-mono text-emerald-500 uppercase tracking-wide">{label}</p>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold">ค่าสถิติสะสม:</span>
            <span className="font-black text-sm text-sky-400">{data.value}</span>
            <span className="font-medium text-slate-400">{data.unit}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Color options
  const barColors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

  return (
    <section 
      id="charts-dashboard" 
      className={`py-20 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900 border-b border-slate-850' : 'bg-white border-b border-slate-100'
      }`}
    >
      <div className="max-w-5xl mx-auto">
        
        {/* Header toolbar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
              DASHBOARD METRICS
            </h2>
            <p className={`text-2xl sm:text-3xl font-black tracking-tight ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              สถิติและผลงานเชิงตัวเลข (วPA)
            </p>
            <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mt-3 rounded-full" />
          </div>

          {/* Toggle buttons */}
          <div className={`p-1 rounded-xl flex items-center gap-1.5 border self-start ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-55 border-slate-200'
          }`}>
            <button
              onClick={() => setChartType('bar')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartType === 'bar'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-450 hover:text-emerald-400'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              แผนภูมิแท่ง
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartType === 'line'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-450 hover:text-emerald-400'
              }`}
            >
              <LineIcon className="w-3.5 h-3.5" />
              แผนภูมิเส้น
            </button>
            <button
              onClick={() => setChartType('area')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartType === 'area'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-450 hover:text-emerald-400'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              แผนภูมิพื้นที่
            </button>
          </div>
        </div>

        {/* Chart Viewport Wrapper */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Main Chart Card */}
          <div className="lg:col-span-8 flex">
            <div className={`p-6 rounded-3xl border w-full flex flex-col justify-between ${
              isDarkMode 
                ? 'bg-slate-950 border-slate-850 shadow-xl' 
                : 'bg-slate-50 border-slate-200 shadow-sm'
            }`}>
              <div className="h-72 w-full pr-4 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'bar' ? (
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: isDarkMode ? '#94a3b8' : '#475569', fontSize: 10, fontWeight: 'bold' }} 
                        stroke={isDarkMode ? '#334155' : '#cbd5e1'}
                      />
                      <YAxis tick={{ fill: isDarkMode ? '#94a3b8' : '#475569', fontSize: 10 }} stroke={isDarkMode ? '#334155' : '#cbd5e1'} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={45}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  ) : chartType === 'line' ? (
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: isDarkMode ? '#94a3b8' : '#475569', fontSize: 10, fontWeight: 'bold' }} 
                        stroke={isDarkMode ? '#334155' : '#cbd5e1'}
                      />
                      <YAxis tick={{ fill: isDarkMode ? '#94a3b8' : '#475569', fontSize: 10 }} stroke={isDarkMode ? '#334155' : '#cbd5e1'} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#10b981" 
                        strokeWidth={3} 
                        activeDot={{ r: 8 }} 
                      />
                    </LineChart>
                  ) : (
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: isDarkMode ? '#94a3b8' : '#475569', fontSize: 10, fontWeight: 'bold' }} 
                        stroke={isDarkMode ? '#334155' : '#cbd5e1'}
                      />
                      <YAxis tick={{ fill: isDarkMode ? '#94a3b8' : '#475569', fontSize: 10 }} stroke={isDarkMode ? '#334155' : '#cbd5e1'} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#10b981" 
                        fillOpacity={1} 
                        fill="url(#chartGradient)" 
                        strokeWidth={3}
                      />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Chart Caption/Footer */}
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-200/10 text-[11px] text-slate-500 font-semibold leading-relaxed">
                <Info className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>ชี้บริเวณแท่งหรือจุดเพื่อดูข้อมูลสถิติแยกตามตัวชี้วัดภารกิจ</span>
              </div>
            </div>
          </div>

          {/* Metrics Quick List cards */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            <div className={`p-6 rounded-3xl border flex-1 space-y-4 ${
              isDarkMode 
                ? 'bg-slate-950 border-slate-850 shadow-xl' 
                : 'bg-slate-50 border-slate-200 shadow-sm'
            }`}>
              <h4 className={`text-xs font-black uppercase tracking-wider font-mono ${
                isDarkMode ? 'text-slate-400' : 'text-slate-500'
              }`}>
                สถิติตัวเลขรายหน่วย
              </h4>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {chartData.map((data, idx) => (
                  <div 
                    key={data.id || idx}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      isDarkMode 
                        ? 'bg-slate-900/40 border-slate-850' 
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <span className={`text-xs font-bold truncate ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      {data.name}
                    </span>
                    <div className="flex items-baseline gap-1 font-mono">
                      <span className="text-sm font-black text-emerald-500">{data.value}</span>
                      <span className="text-[10px] text-slate-500">{data.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
