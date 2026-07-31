import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function VisualCharts({ data }) {
  if (!data || !data.operations) return null;

  // Enhance data for chart rendering
  const chartData = data.operations.map(op => {
    const safeName = op.name ? String(op.name) : 'Unnamed Operation';
    return {
      name: safeName,
      shortName: safeName.length > 20 ? safeName.substring(0, 20) + '...' : safeName,
      avgCycleTime: op.avgCycleTime || 0,
      status: op.status
    };
  });

  const getColor = (status) => {
    switch(status) {
      case 'green': return '#10b981';
      case 'yellow': return '#f59e0b';
      case 'red': return '#ef4444';
      default: return '#3b82f6';
    }
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', padding: '16px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', maxWidth: '300px' }}>
          <p style={{ color: '#fff', fontWeight: 'bold', marginBottom: '12px' }}>{item.name}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Avg Cycle Time: <span style={{ color: getColor(item.status), fontWeight: 'bold', fontSize: '1rem' }}>{item.avgCycleTime.toFixed(2)}s</span>
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Status: <span style={{ color: getColor(item.status), fontWeight: 'bold' }}>
                {item.status === 'red' ? 'Potential Bottleneck' : item.status === 'yellow' ? 'Needs Monitoring' : 'Normal'}
              </span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', flex: 1 }}>
      
      <div className="glass-panel fade-in" style={{ flex: 1, minHeight: '500px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Bottleneck Visualization Chart</h2>
            <p style={{ color: 'var(--text-muted)' }}>Compare average cycle times across all operations and identify constraints.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#10b981' }}></div>
              <span>Normal (&lt; 31s)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#f59e0b' }}></div>
              <span>Needs Monitoring (31-45s)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#ef4444' }}></div>
              <span>Potential Bottleneck (&gt; 45s)</span>
            </div>
          </div>
        </div>
        
        <div style={{ flex: 1, minHeight: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="shortName" 
                stroke="#64748b" 
                fontSize={11} 
                angle={-45} 
                textAnchor="end" 
                tickMargin={10} 
              />
              <YAxis stroke="#64748b" fontSize={12} tickFormatter={(val) => `${val}s`} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="avgCycleTime" name="Average Cycle Time" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
