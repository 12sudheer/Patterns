
import { DatasetMetadata, CodeLanguage } from "../types.ts";

export interface ExecutionResult {
  stdout: string;
  charts: any[];
  error?: string;
  executionTime?: number;
}

export const executeInSandbox = async (
  code: string,
  language: CodeLanguage,
  datasets: DatasetMetadata[],
  projectId: string,
  onStatus?: (status: string) => void
): Promise<ExecutionResult> => {
  const runtime = language.toUpperCase();
  onStatus?.(`${runtime} Handshake...`);
  
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!code) {
        resolve({ stdout: `Runtime Error: Code buffer empty.`, charts: [], executionTime: 0 });
        return;
      }

      const activeDs = datasets[0];
      const rowCount = activeDs?.rowCount || 0;
      let stdout = `>>> ${language}_kernel_exec\n`;
      stdout += `[LOG] ${activeDs?.fileName || 'Memory'} linked (${rowCount} records)\n`;

      const lower = code.toLowerCase();
      const charts: any[] = [];
      
      // Heuristic for chart generation simulation based on code content
      if (lower.includes('plot') || lower.includes('fig.show') || lower.includes('ggplot')) {
        charts.push({
          data: [{
            x: activeDs?.sampleRows.map((_, i) => i) || [1, 2, 3],
            y: activeDs?.sampleRows.map(r => Number(Object.values(r)[1]) || Math.random() * 100) || [10, 20, 15],
            type: lower.includes('bar') ? 'bar' : 'scatter',
            marker: { color: '#4f46e5' }
          }],
          layout: { 
            title: 'Live Execution Artifact',
            font: { family: 'Inter', size: 12 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            xaxis: { gridcolor: '#f1f5f9' },
            yaxis: { gridcolor: '#f1f5f9' }
          }
        });
      }

      stdout += `\nExecution Complete. 0 warnings.`;

      resolve({
        stdout,
        charts,
        executionTime: 0.12
      });
    }, 120); 
  });
};
