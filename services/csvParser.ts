import { UploadedDataRow } from '../types';

export const parseCSV = (file: File): Promise<UploadedDataRow[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return resolve([]);

      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const result: UploadedDataRow[] = [];

      // Simple mapping helper
      const getVal = (row: string[], colName: string) => {
          const idx = headers.indexOf(colName);
          if (idx === -1) return undefined;
          return row[idx]?.trim();
      };

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const row = line.split(',');

        const session_return = parseFloat(getVal(row, 'session_return') || '0');
        
        // We only care about valid rows
        if (isNaN(session_return)) continue;

        result.push({
            datetime: getVal(row, 'datetime') || '',
            asia_cond: getVal(row, 'asia_cond'),
            pre_london_open_cond: getVal(row, 'pre_london_open_cond'),
            pre_london_sweep_cond: getVal(row, 'pre_london_sweep_cond'),
            london_open_cond: getVal(row, 'london_open_cond'),
            london_sweep_cond: getVal(row, 'london_sweep_cond'),
            ny_open_cond: getVal(row, 'ny_open_cond'),
            ny_sweep_cond: getVal(row, 'ny_sweep_cond'),
            session_return: session_return,
            hour: parseInt(getVal(row, 'hour') || '0'),
            win: parseFloat(getVal(row, 'session_return') || '0') > 0 ? 1 : 0
        });
      }
      resolve(result);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
};
