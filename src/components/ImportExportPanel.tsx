/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import * as XLSX from 'xlsx';
import { useDatabase } from '../store/DatabaseContext';
import { FileUp, FileDown, Table as TableIcon } from 'lucide-react';
import { Table, Field } from '../types';

export default function ImportExportPanel() {
  const { addTable, db } = useDatabase();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const json = XLSX.utils.sheet_to_json(worksheet) as any[];

      if (json.length > 0) {
        const fields: Field[] = Object.keys(json[0]).map((key, i) => ({
          id: 'f' + Date.now() + i,
          name: key,
          type: typeof json[0][key] === 'number' ? 'Number' : 'Text'
        }));

        const newTable: Table = {
          id: 't' + Date.now(),
          name: file.name.split('.')[0],
          fields,
          data: json,
          createdAt: new Date().toISOString()
        };

        addTable(newTable);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const exportTable = (table: Table) => {
    const worksheet = XLSX.utils.json_to_sheet(table.data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, table.name);
    XLSX.writeFile(workbook, `${table.name}.xlsx`);
  };

  return (
    <div className="p-8 space-y-8 bg-white h-full">
      <section>
        <h2 className="text-xl font-bold text-[#a2192e] mb-4 flex items-center gap-2">
          <FileUp size={24} /> Import Data
        </h2>
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center hover:border-[#a2192e] transition-colors group">
          <input 
            type="file" 
            accept=".csv, .xlsx, .xls" 
            onChange={handleFileUpload}
            className="hidden" 
            id="file-upload" 
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-gray-50 rounded-full group-hover:bg-[#ffe4e1] transition-colors">
                <FileUp size={48} className="text-gray-400 group-hover:text-[#a2192e]" />
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-700">Choose a file or drag and drop</p>
                <p className="text-sm text-gray-400">Supported formats: CSV, Excel (.xlsx, .xls)</p>
              </div>
            </div>
          </label>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-[#a2192e] mb-4 flex items-center gap-2">
          <FileDown size={24} /> Export Tables
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {db.tables.map(table => (
            <div key={table.id} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <TableIcon size={20} className="text-[#a2192e]" />
                <div>
                  <h3 className="font-bold text-sm">{table.name}</h3>
                  <p className="text-xs text-gray-400">{table.data.length} records</p>
                </div>
              </div>
              <button 
                onClick={() => exportTable(table)}
                className="p-2 hover:bg-[#ffe4e1] rounded-full text-[#a2192e] transition-colors"
              >
                <FileDown size={20} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
