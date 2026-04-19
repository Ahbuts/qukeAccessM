/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import alasql from 'alasql';
import { Play, Table as TableIcon, AlertCircle } from 'lucide-react';

export default function QueryEditor() {
  const { db } = useDatabase();
  const [sql, setSql] = useState('SELECT * FROM Customers');
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const runQuery = () => {
    try {
      setError(null);
      // Register tables with alasql
      db.tables.forEach(table => {
        alasql(`CREATE TABLE IF NOT EXISTS ${table.name}`);
        alasql(`DELETE FROM ${table.name}`); // Clear old data for simulation
        alasql.tables[table.name].data = table.data;
      });

      const res = alasql(sql);
      setResults(Array.isArray(res) ? res : [res]);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 bg-gray-50 border-b border-gray-300 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#a2192e] uppercase flex items-center gap-2">
          <Play size={14} /> SQL Query Designer
        </h2>
        <button 
          onClick={runQuery}
          className="bg-[#a2192e] text-white px-4 py-1 rounded text-xs font-bold hover:bg-opacity-90 flex items-center gap-2"
        >
          <Play size={14} fill="currentColor" /> Run Query
        </button>
      </div>

      <div className="h-1/3 border-b border-gray-300">
        <textarea 
          className="w-full h-full p-4 font-mono text-sm resize-none outline-none"
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          placeholder="Type your SQL here..."
        />
      </div>

      <div className="flex-1 overflow-auto flex flex-col">
        {error ? (
          <div className="p-8 text-red-500 flex flex-col items-center gap-2">
            <AlertCircle size={48} />
            <p className="font-bold">Error executing SQL:</p>
            <p className="text-sm border border-red-200 bg-red-50 p-4 rounded w-full max-w-lg font-mono">{error}</p>
          </div>
        ) : results.length > 0 ? (
          <div className="flex-1 overflow-auto">
             <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 bg-[#f3f3f3]">
                <tr>
                  {Object.keys(results[0]).map(key => (
                    <th key={key} className="border border-gray-300 px-4 py-2 text-left bg-[#f3f3f3] text-gray-600 truncate">
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    {Object.values(row).map((val: any, j) => (
                      <td key={j} className="border border-gray-300 px-4 py-1.5 truncate max-w-xs">{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-2 p-12 text-center">
            <TableIcon size={48} className="opacity-20" />
            <p>Results will appear here after execution</p>
          </div>
        )}
      </div>

      <div className="h-6 bg-gray-50 border-t border-gray-300 px-3 flex items-center text-[10px] text-gray-500 justify-between">
        <span>Rows returned: {results.length}</span>
        <span>{error ? 'Query Failed' : 'Ready'}</span>
      </div>
    </div>
  );
}
