import React from 'react';
import { AlertCircle, CheckCircle, Clock, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function OperationDashboard({ data }) {
  if (!data || !data.operations) return null;

  // Sort operations by average cycle time descending to highlight the highest times first
  const sortedOperations = [...data.operations].sort((a, b) => b.avgCycleTime - a.avgCycleTime);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const currentDate = new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString();
    
    // Title
    doc.setFontSize(18);
    doc.text('Bottleneck Identification Report', 14, 22);
    
    // Subtitle (Date)
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${currentDate}`, 14, 30);
    
    // Table Structure
    const tableColumn = ["Operation Name", "Average Cycle Time (seconds)", "Status"];
    const tableRows = [];

    sortedOperations.forEach(op => {
      const statusText = op.status === 'red' ? 'Potential Bottleneck' : 
                         op.status === 'yellow' ? 'Needs Monitoring' : 'Normal';
      const opData = [
        op.name,
        `${op.avgCycleTime}s`,
        statusText
      ];
      tableRows.push(opData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      theme: 'grid',
      headStyles: { fillColor: [239, 68, 68] } // Red theme for bottleneck focus
    });

    const fileDate = new Date().toISOString().split('T')[0];
    doc.save(`Bottleneck_Analysis_${fileDate}.pdf`);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'green': return <span className="status-badge normal"><CheckCircle size={14} style={{marginRight: '6px'}}/> Normal</span>;
      case 'yellow': return <span className="status-badge attention"><AlertCircle size={14} style={{marginRight: '6px'}}/> Needs Monitoring</span>;
      case 'red': return <span className="status-badge critical"><Clock size={14} style={{marginRight: '6px'}}/> Potential Bottleneck</span>;
      default: return null;
    }
  };

  return (
    <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ fontSize: '1.25rem' }}>Bottleneck Identification</h2>
          <button 
            onClick={handleDownloadPDF}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--accent)', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '0.875rem', cursor: 'pointer', fontWeight: 'bold' }}
            title="Download PDF"
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
        
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--status-green)' }}></div>
            <span>Normal (&lt; 31s)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--status-yellow)' }}></div>
            <span>Needs Monitoring (31-45s)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 'bold' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--status-red)', boxShadow: '0 0 8px var(--status-red)' }}></div>
            <span style={{ color: 'var(--status-red)' }}>Potential Bottleneck (&gt; 45s)</span>
          </div>
        </div>
      </div>
      
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Operation Name</th>
              <th>Average Cycle Time (seconds)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sortedOperations.map((op, idx) => (
              <tr key={idx} style={{ 
                background: op.status === 'red' ? 'var(--status-red-bg)' : 
                           op.status === 'yellow' ? 'var(--status-yellow-bg)' : 'transparent',
                borderLeft: `4px solid var(--status-${op.status})` 
              }}>
                <td style={{ fontWeight: '500', color: op.status === 'red' ? '#fff' : 'inherit' }}>{op.name}</td>
                <td style={{ fontWeight: '600' }}>{op.avgCycleTime.toFixed(2)}s</td>
                <td>{getStatusBadge(op.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
