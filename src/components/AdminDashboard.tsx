import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, TrendingUp, BarChart3, Activity } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useState, useEffect } from "react";

const data = [
  { name: 'Bandra West Hub', value: 450 },
  { name: 'Another East', value: 380 },
  { name: 'Power Swap', value: 310 },
  { name: 'Worli Plaza', value: 290 },
  { name: 'BKC Terminal', value: 220 },
];

const AdminDashboard = () => {
  const average = 336;
  const [isLoaded, setIsLoaded] = useState(false);
  const [animatedValues, setAnimatedValues] = useState([0, 0, 0]);

  useEffect(() => {
    setIsLoaded(true);
    // Animate counter values
    const targetValues = [1680, 450, 336];
    const duration = 2000;
    const steps = 60;
    const stepTime = duration / steps;
    
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easedProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      
      setAnimatedValues(targetValues.map(target => Math.floor(target * easedProgress)));
      
      if (currentStep >= steps) {
        setAnimatedValues(targetValues);
        clearInterval(interval);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className={`mb-8 transform transition-all duration-1000 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-3 animate-fade-in">
            Admin Dashboard
          </h1>
          <p className="text-slate-600 text-lg">Real-time EV charging station analytics and insights</p>
        </div>

        {/* Chart Section */}
        <Card className={`w-full shadow-2xl border-0 bg-white/70 backdrop-blur-sm hover:shadow-3xl transition-all duration-500 hover:scale-[1.01] transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent flex items-center gap-2">
              <Activity className="w-6 h-6 text-blue-600 animate-pulse" />
              Station Usage Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748b"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis 
                    stroke="#64748b"
                    fontSize={12}
                    domain={[0, 600]}
                  />
                  <ReferenceLine 
                    y={average} 
                    stroke="#f59e0b" 
                    strokeDasharray="8 8" 
                    strokeWidth={2}
                    label={{ value: `Average: ${average}`, position: "right", style: { fill: "#f59e0b", fontWeight: "bold" } }}
                  />
                  <defs>
                    <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="50%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                      <feMerge> 
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="url(#lineGradient)" 
                    strokeWidth={4}
                    dot={{ fill: "#ffffff", stroke: "#10b981", strokeWidth: 3, r: 6, filter: "url(#glow)" }}
                    activeDot={{ r: 10, fill: "#10b981", stroke: "#ffffff", strokeWidth: 3, filter: "url(#glow)" }}
                    animationDuration={2000}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className={`bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ animationDelay: '200ms' }}>
            <CardContent className="p-8">
              <div className="flex items-center space-x-6">
                <div className="p-4 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                  <Zap className="w-10 h-10 text-white drop-shadow-md" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-700 mb-2 uppercase tracking-wide">Active</p>
                  <p className="text-4xl font-bold text-emerald-900 mb-1 font-mono">{animatedValues[0]}</p>
                  <p className="text-sm text-emerald-600 font-medium">Total Sessions Today</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={`bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ animationDelay: '400ms' }}>
            <CardContent className="p-8">
              <div className="flex items-center space-x-6">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                  <TrendingUp className="w-10 h-10 text-white drop-shadow-md" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-blue-700 mb-2 uppercase tracking-wide">Peak</p>
                  <p className="text-4xl font-bold text-blue-900 mb-1 font-mono">{animatedValues[1]}</p>
                  <p className="text-sm text-blue-600 font-medium">Highest Usage (Bandra West Hub)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={`bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ animationDelay: '600ms' }}>
            <CardContent className="p-8">
              <div className="flex items-center space-x-6">
                <div className="p-4 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                  <BarChart3 className="w-10 h-10 text-white drop-shadow-md" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-teal-700 mb-2 uppercase tracking-wide">Average</p>
                  <p className="text-4xl font-bold text-teal-900 mb-1 font-mono">{animatedValues[2]}</p>
                  <p className="text-sm text-teal-600 font-medium">Average Sessions per Station</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className={`border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ animationDelay: '800ms' }}>
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-800">Station Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {data.map((station, index) => (
                  <div key={station.name} className="group hover:bg-slate-50 p-3 rounded-lg transition-all duration-300">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">{station.name}</span>
                      <span className="text-sm text-slate-600 w-12 text-right font-mono">{station.value}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-1000 ease-out shadow-sm"
                          style={{ 
                            width: isLoaded ? `${(station.value / 450) * 100}%` : '0%',
                            animationDelay: `${1000 + index * 200}ms`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className={`border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ animationDelay: '1000ms' }}>
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-800">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { label: "Total Stations", value: "5", color: "text-slate-700" },
                  { label: "Active Now", value: "4", color: "text-emerald-600" },
                  { label: "Maintenance", value: "1", color: "text-orange-600" },
                  { label: "Average Wait Time", value: "12 min", color: "text-slate-700" }
                ].map((stat, index) => (
                  <div key={stat.label} className="flex justify-between items-center py-3 px-4 rounded-lg hover:bg-slate-50 transition-all duration-300 group">
                    <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">{stat.label}</span>
                    <span className={`font-bold text-lg ${stat.color} group-hover:scale-110 transition-transform duration-200`}>{stat.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;