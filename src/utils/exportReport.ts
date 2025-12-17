import * as XLSX from 'xlsx';

interface Detection {
  id: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  confidence: number;
  capturedImage: string;
}

export const exportToExcel = (detections: Detection[]) => {
  const data = detections.map((d, index) => ({
    'S.No': index + 1,
    'Camera': d.cameraName,
    'Location': d.location,
    'Date': d.timestamp.toLocaleDateString(),
    'Time': d.timestamp.toLocaleTimeString(),
    'Confidence': `${d.confidence}%`,
    'Detection ID': d.id
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Detections');
  
  XLSX.writeFile(wb, `Railway_Security_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPDF = (detections: Detection[]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Southern Railway Security Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #1e40af; text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #1e40af; color: white; }
        img { max-width: 100px; max-height: 100px; }
      </style>
    </head>
    <body>
      <h1>🚂 Southern Railway Security Report</h1>
      <p>Generated: ${new Date().toLocaleString()}</p>
      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>Camera</th>
            <th>Location</th>
            <th>Date & Time</th>
            <th>Confidence</th>
            <th>Image</th>
          </tr>
        </thead>
        <tbody>
          ${detections.map((d, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${d.cameraName}</td>
              <td>${d.location}</td>
              <td>${d.timestamp.toLocaleString()}</td>
              <td>${d.confidence}%</td>
              <td><img src="${d.capturedImage}" /></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <p>Total: ${detections.length} detections</p>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 500);
};