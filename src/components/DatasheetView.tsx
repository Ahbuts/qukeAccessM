/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

export default function DatasheetView() {
  const { db, currentObject, updateTable } = useDatabase();
  const table = db.tables.find(t => t.id === currentObject.id);
  
  const [activeRowIndex, setActiveRowIndex] = useState(0);

  if (!table) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4">
        <div className="p-8 border-2 border-dashed border-gray-200 rounded-xl">
          Select a table from the Navigation Pane
        </div>
      </div>
    );
  }

  const handleCellChange = (rowIndex: number, fieldName: string, value: any) => {
    const newData = [...table.data];
    newData[rowIndex] = { ...newData[rowIndex], [fieldName]: value };
    updateTable({ ...table, data: newData });
  };

  const addField = (type: any) => {
    const name = `Field${table.fields.length + 1}`;
    const newField = {
      id: 'f' + Date.now(),
      name,
      type
    };
    const newData = table.data.map(row => ({
      ...row,
      [name]: type === 'Number' ? 0 : ''
    }));
    updateTable({ ...table, fields: [...table.fields, newField], data: newData });
  };

  const addNewRow = () => {
    const newRow = table.fields.reduce((acc, field) => {
      acc[field.name] = field.type === 'Number' ? 0 : '';
      return acc;
    }, {} as any);
    updateTable({ ...table, data: [...table.data, newRow] });
    setActiveRowIndex(table.data.length);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-[13px] table-fixed min-w-[600px] text-right" dir="rtl">
          <thead className="sticky top-0 z-10 bg-[#F9F9F9]">
            <tr>
              <th className="w-10 border border-access-border bg-[#F9F9F9] font-normal text-gray-400">*</th>
              {table.fields.map(field => (
                <th key={field.id} className="border border-access-border px-3 py-2 text-right font-normal text-[#666] bg-[#F9F9F9] hover:bg-gray-200 transition-colors cursor-pointer group">
                  <div className="flex items-center justify-between gap-2">
                    <span>{field.name}</span>
                    <span className="text-[10px] text-gray-300 opacity-0 group-hover:opacity-100 uppercase tracking-tighter">{field.type}</span>
                  </div>
                </th>
              ))}
              <th className="border border-access-border p-0 bg-gray-50 italic font-normal hover:bg-gray-100 transition-colors">
                <select 
                  className="w-full h-full px-3 py-2 bg-transparent outline-none cursor-pointer text-gray-400 appearance-none text-center"
                  onChange={(e) => {
                    if (e.target.value) {
                      addField(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  value=""
                >
                  <option value="" disabled>انقر للإضافة...</option>
                  <option value="Text">نص (Text)</option>
                  <option value="Number">رقم (Number)</option>
                  <option value="Date/Time">تاريخ/وقت</option>
                  <option value="Currency">عملة</option>
                  <option value="Yes/No">نعم/لا</option>
                </select>
              </th>
            </tr>
          </thead>
          <tbody>
            {table.data.map((row, rowIndex) => (
              <tr 
                key={rowIndex} 
                onClick={() => setActiveRowIndex(rowIndex)}
                className={cn(
                  "hover:bg-access-hover transition-colors",
                  rowIndex % 2 === 1 ? "bg-[#FDFDFD]" : "bg-white",
                  activeRowIndex === rowIndex && "bg-access-hover/60"
                )}
              >
                <td className="border border-access-border bg-[#F3F3F3] text-[10px] text-center font-bold text-gray-400 select-none">
                  {rowIndex === activeRowIndex ? '▶' : ''}
                </td>
                {table.fields.map(field => (
                  <td key={field.id} className="border border-access-border p-0 h-6 focus-within:ring-2 focus-within:ring-access-maroon/20 focus-within:z-10 relative">
                    <input
                      className="w-full h-full px-3 outline-none bg-transparent border-none appearance-none"
                      value={row[field.name] ?? ''}
                      onChange={(e) => handleCellChange(rowIndex, field.name, e.target.value)}
                    />
                  </td>
                ))}
                <td className="border border-access-border bg-gray-50"></td>
              </tr>
            ))}
            {/* New Record Placeholder */}
            <tr className="bg-gray-50 opacity-60 hover:opacity-100 transition-opacity" onClick={addNewRow}>
              <td className="border border-access-border bg-[#F3F3F3] text-sm text-center text-gray-400">(جديد)</td>
              {table.fields.map(field => (
                <td key={field.id} className="border border-access-border h-6 bg-white cursor-pointer px-3 text-gray-400 italic">...</td>
              ))}
              <td className="border border-access-border"></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Record Navigation Bar */}
      <div className="h-10 bg-access-sidebar border-t border-access-border flex items-center px-4 gap-4 text-[12px] shrink-0 select-none" dir="rtl">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-600">السجل:</span>
          <button 
            disabled={activeRowIndex === 0}
            onClick={() => setActiveRowIndex(0)}
            className="px-3 py-1 border border-[#CCC] bg-white rounded-sm hover:bg-gray-50 text-[11px] disabled:opacity-30"
          >
            |&lt;
          </button>
          <button 
            disabled={activeRowIndex === 0}
            onClick={() => setActiveRowIndex(Math.max(0, activeRowIndex - 1))}
            className="px-3 py-1 border border-[#CCC] bg-white rounded-sm hover:bg-gray-50 text-[11px] disabled:opacity-30"
          >
            &lt;
          </button>
          <div className="px-2 py-1 bg-white border border-[#CCC] min-w-[40px] text-center rounded-sm">
            {activeRowIndex + 1}
          </div>
          <span className="text-gray-500">من {table.data.length}</span>
          <button 
            disabled={activeRowIndex >= table.data.length - 1}
            onClick={() => setActiveRowIndex(Math.min(table.data.length - 1, activeRowIndex + 1))}
            className="px-3 py-1 border border-[#CCC] bg-white rounded-sm hover:bg-gray-50 text-[11px] disabled:opacity-30"
          >
            &gt;
          </button>
          <button 
            disabled={activeRowIndex >= table.data.length - 1}
            onClick={() => setActiveRowIndex(table.data.length - 1)}
            className="px-3 py-1 border border-[#CCC] bg-white rounded-sm hover:bg-gray-50 text-[11px] disabled:opacity-30"
          >
            &gt;|
          </button>
        </div>
        
        <div className="flex items-center gap-4 text-gray-500 font-medium">
          <div className="w-[1px] h-5 bg-[#CCC]" />
          <button onClick={addNewRow} className="px-4 py-1 border border-[#CCC] bg-white rounded-sm hover:bg-gray-100 flex items-center gap-2">
            <Plus size={12} />
            <span>سجل جديد</span>
          </button>
          <button className="px-4 py-1 border border-[#CCC] bg-white rounded-sm hover:bg-gray-100">
             بحث...
          </button>
        </div>
      </div>
    </div>
  );
}
