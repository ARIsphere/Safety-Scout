import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, RadialBarChart, RadialBar, PolarAngleAxis, AreaChart, XAxis, YAxis, CartesianGrid, Area } from 'recharts';
import type { CrimeIndexData, HistoricalDataPoint } from '../types';

interface ResultsDisplayProps {
  data: CrimeIndexData | null;
  isLoading: boolean;
  error: string | null;
  county: string;
}

const getRiskColor = (level: CrimeIndexData['riskLevel']) => {
    switch (level) {
        case 'Low': return '#22c55e'; // green-500
        case 'Moderate': return '#eab308'; // yellow-500
        case 'Elevated': return '#f97316'; // orange-500
        case 'High': return '#ef4444'; // red-500
        case 'Very High': return '#b91c1c'; // red-700
        default: return '#6b7280'; // gray-500
    }
}

const InfoCard: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode }> = ({ title, children, icon }) => (
  <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
    <div className="flex items-center mb-3">
        <div className="text-cyan-400 mr-3">{icon}</div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
    </div>
    <div className="text-gray-300 space-y-2">{children}</div>
  </div>
);

const BulletList: React.FC<{ items: string[] }> = ({ items }) => (
    <ul className="list-disc list-inside space-y-2">
        {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
);

const PIE_CHART_COLORS = ['#06b6d4', '#6366f1', '#ec4899', '#f59e0b', '#10b981'];

const WelcomeState: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full bg-gray-800 p-8 rounded-lg text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-cyan-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 15.91L12 12l-3.91 3.91M12 12l3.91-3.91L12 12l-3.91-3.91L12 12z" />
        </svg>
        <h2 className="text-2xl font-bold text-white mb-2">Welcome to Safety Scout</h2>
        <p className="text-gray-400 max-w-md">
            Select a county from the control panel and click "Analyze Crime Risk" to generate a real-time, AI-powered predictive analysis.
        </p>
    </div>
);

const RiskIndexGauge: React.FC<{ value: number, level: CrimeIndexData['riskLevel'] }> = ({ value, level }) => {
    const color = getRiskColor(level);
    const data = [{ name: 'Risk', value }];
    return (
        <div className="w-full h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                    innerRadius="70%"
                    outerRadius="100%"
                    data={data}
                    startAngle={180}
                    endAngle={0}
                    barSize={30}
                >
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={15} angleAxisId={0}>
                         <Cell fill={color} />
                    </RadialBar>
                </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-5xl font-bold" style={{ color }}>{value}</span>
                <span className="text-xl font-semibold text-gray-200 mt-1">{level}</span>
                <span className="text-sm text-gray-400">Risk Index</span>
            </div>
        </div>
    );
};

const HistoricalTrendChart: React.FC<{ data: HistoricalDataPoint[] }> = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                <XAxis dataKey="year" stroke="#9ca3af" />
                <YAxis domain={[0, 100]} stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568' }}/>
                <Area type="monotone" dataKey="riskIndex" name="Risk Index" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorUv)" />
            </AreaChart>
        </ResponsiveContainer>
    );
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data, isLoading, error, county }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-800 p-8 rounded-lg">
        <div className="text-center">
            <svg className="animate-spin mx-auto h-12 w-12 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-4 text-lg font-semibold text-white">Generating AI analysis for {county}...</p>
            <p className="text-gray-400">This may take a moment.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-red-900/20 border border-red-700 p-8 rounded-lg text-center">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-xl font-bold text-red-400 mb-2">Analysis Failed</h3>
        <p className="text-red-300">{error}</p>
      </div>
    );
  }

  if (!data) {
    return <WelcomeState />;
  }

  return (
    <div className="space-y-6">
        <h2 className="text-3xl font-bold text-white">Crime Risk Analysis: <span className="text-cyan-400">{county}</span></h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 md:col-span-2 bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col items-center justify-center">
                 <RiskIndexGauge value={data.riskIndex} level={data.riskLevel} />
            </div>
             <div className="lg:col-span-2 md:col-span-2 bg-gray-800 p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-semibold text-white mb-3">Crime Type Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie 
                            data={data.crimeTypeBreakdown} 
                            dataKey="probability" 
                            nameKey="type" 
                            cx="50%" 
                            cy="50%" 
                            innerRadius={60}
                            outerRadius={100} 
                            fill="#8884d8" 
                            paddingAngle={5}
                            labelLine={false}
                            label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                              const RADIAN = Math.PI / 180;
                              const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                              const x = cx + radius * Math.cos(-midAngle * RADIAN);
                              const y = cy + radius * Math.sin(-midAngle * RADIAN);
                              
                              return (
                                <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontWeight="bold" fontSize="14">
                                  {`${(percent * 100).toFixed(0)}%`}
                                </text>
                              );
                            }}
                        >
                            {data.crimeTypeBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} />)}
                        </Pie>
                         <Tooltip 
                            formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]}
                            contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '0.5rem' }}
                        />
                         <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: '20px' }} iconType="square" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
        
        <InfoCard title="AI Summary" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
            <p>{data.summary}</p>
        </InfoCard>

        {data.historicalData && data.historicalData.length > 0 && (
          <InfoCard title="Historical Risk Trend (Past 5 Years)" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}>
            <HistoricalTrendChart data={data.historicalData} />
          </InfoCard>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InfoCard title="Key Contributing Factors" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}>
                <BulletList items={data.contributingFactors} />
            </InfoCard>
            <InfoCard title="Preventative Tips" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m0-6H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                 <BulletList items={data.preventativeTips} />
            </InfoCard>
        </div>
    </div>
  );
};