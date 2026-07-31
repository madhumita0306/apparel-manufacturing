// Utility script for client-side metric calculations based on average cycle time

export const processTimeStudy = (rawData) => {
  const operations = [];
  
  rawData.forEach((row, index) => {
    let rawName;
    let rawTimes = [];
    
    // Check if robust 2D array matrix from Excel ( {header: 1} )
    if (Array.isArray(row)) {
        if (index === 0) return; // Skip Header Row
        rawName = row[0];
        rawTimes = row.slice(1, 6); // Grab up to 5 columns of times (Columns B-F)
    } 
    // Fallback: Legacy JSON Object Processing
    else {
        rawName = row["Column1"];
        const keys = ["Cycle time or no.of pieces", "Column3", "Column4", "Column5", "Column6"];
        keys.forEach(key => { if (row[key] !== undefined && row[key] !== "") rawTimes.push(row[key]); });
    }
    
    // Skip empty lines or legacy headers
    if (!rawName || rawName === "Operation name" || rawName.includes("Numbers are in seconds")) return;
    
    // Extract actual numeric cycle times
    const cycleTimes = rawTimes.map(t => parseFloat(t)).filter(n => !isNaN(n));
    if (cycleTimes.length === 0) return;
    
    // Core Calculations: Average of the 5 cycle time observations (or whatever is present)
    const totalTime = cycleTimes.reduce((a, b) => a + b, 0);
    const avgCycleTime = totalTime / cycleTimes.length;
    
    // Status Logic:
    // Green: Less than 31 s
    // Yellow: 31-45 s
    // Red: Above 45 s
    let status = 'green';
    if (avgCycleTime > 45) status = 'red';
    else if (avgCycleTime >= 31) status = 'yellow';
    
    operations.push({
      id: Math.random().toString(36).substr(2, 9),
      name: rawName,
      avgCycleTime: parseFloat(avgCycleTime.toFixed(2)),
      status,
      cycleTimes
    });
  });
  
  if (operations.length === 0) return null;
  
  // Find peak bottleneck (highest average cycle time)
  const peakBottleneck = [...operations].sort((a, b) => b.avgCycleTime - a.avgCycleTime)[0];
  
  return {
    operations,
    peakBottleneck,
    totalOperations: operations.length
  };
};

