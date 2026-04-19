/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Plus, Table as TableIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function FormView() {
  const { db, currentObject, updateTable } = useDatabase();
  
  // Fix: Find the form first, then its linked table
  const form = db.forms.find(f => f.id === currentObject.id);
  const table = db.tables.find(t => t.id === (form?.tableId || currentObject.id));
  
  const [recordIndex, setRecordIndex] = useState(0);

  if (!table) {
    return (
      <div className="h-full flex items-center justify-center bg-access-bg text-gray-400 font-bold uppercase tracking-widest">
        الجدول المرتبط غير موجود
      </div>
    );
  }

  // Handle the "New Record" state: if index equals data length, it's a new entry
  const isNewRecord = recordIndex >= table.data.length;
  const row = isNewRecord ? {} : table.data[recordIndex] || {};

  const handleInputChange = (fieldName: string, value: any) => {
    const newData = [...table.data];
    if (isNewRecord) {
      // Create fresh row with all fields defaulted
      const newRow = table.fields.reduce((acc, f) => {
        acc[f.name] = f.type === 'Number' ? 0 : '';
        return acc;
      }, {} as any);
      newRow[fieldName] = value;
      updateTable({ ...table, data: [...table.data, newRow] });
    } else {
      newData[recordIndex] = { ...newData[recordIndex], [fieldName]: value };
      updateTable({ ...table, data: newData });
    }
  };

  const addNewRecord = () => {
    setRecordIndex(table.data.length);
  };

  return (
    <div className="h-full flex flex-col bg-access-bg overflow-hidden font-sans">
      <div className="p-10 flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto bg-white shadow-2xl rounded-sm border border-access-border overflow-hidden">
          <div className="bg-access-maroon text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TableIcon size={20} />
              <h2 className="font-bold text-lg uppercase tracking-tight">واجهة الإدخال: {table.name}</h2>
            </div>
            <div className="text-xs opacity-70 font-bold uppercase tracking-widest">Access Forms</div>
          </div>
          <div className="p-10 space-y-8">
            <AnimatePresence mode="wait">
              <motion.div 
                key={recordIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {table.fields.map(field => (
                  <div key={field.id} className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-10">
                    <label className="w-36 text-[11px] font-black text-gray-400 sm:text-right uppercase tracking-widest">
                      {field.name}:
                    </label>
                    <div className="flex-1">
                      <input 
                        type={field.type === 'Number' ? 'number' : 'text'}
                        className={cn(
                          "w-full border-b border-access-border focus:border-access-maroon outline-none py-2 text-sm font-bold transition-all bg-transparent",
                          isNewRecord && "border-blue-200 focus:border-blue-500"
                        )}
                        value={row[field.name] ?? ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        placeholder={isNewRecord ? "(إدخال جديد...)" : ""}
                      />
                      <div className="mt-1 text-[9px] text-gray-300 font-bold uppercase tracking-tight">Type: {field.type}</div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
            
            {isNewRecord && (
              <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-sm text-[11px] font-bold uppercase tracking-widest flex items-center gap-2">
                <Plus size={14} />
                أنت الآن تقوم بإدخال سجل جديد
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Navigation */}
      <div className="h-12 bg-access-sidebar border-t border-access-border flex items-center px-6 justify-between gap-6 text-[12px]">
        <div className="flex items-center gap-2">
           <button 
            disabled={recordIndex === 0}
            onClick={() => setRecordIndex(0)}
            className="px-3 py-1.5 border border-[#CCC] bg-white rounded-sm hover:bg-access-hover text-[11px] disabled:opacity-30 transition-all font-bold"
          >
            |&lt;
          </button>
          <button 
            disabled={recordIndex === 0}
            onClick={() => setRecordIndex(recordIndex - 1)}
            className="px-3 py-1.5 border border-[#CCC] bg-white rounded-sm hover:bg-access-hover text-[11px] disabled:opacity-30 transition-all font-bold"
          >
            &lt;
          </button>
          <div className="px-6 py-1.5 bg-white border border-access-border min-w-[140px] text-center font-bold shadow-inner">
             {isNewRecord ? "سجل جديد" : `${recordIndex + 1} من ${table.data.length}`}
          </div>
          <button 
            disabled={isNewRecord}
            onClick={() => setRecordIndex(Math.min(table.data.length, recordIndex + 1))}
            className="px-3 py-1.5 border border-[#CCC] bg-white rounded-sm hover:bg-access-hover text-[11px] disabled:opacity-30 transition-all font-bold"
          >
            &gt;
          </button>
          <button 
            disabled={isNewRecord}
            onClick={() => setRecordIndex(Math.max(0, table.data.length - 1))}
            className="px-3 py-1.5 border border-[#CCC] bg-white rounded-sm hover:bg-access-hover text-[11px] disabled:opacity-30 transition-all font-bold"
          >
            &gt;|
          </button>
        </div>

        <button 
          onClick={addNewRecord}
          className="px-4 py-1.5 bg-access-maroon text-white rounded-sm font-black text-[11px] uppercase tracking-widest hover:bg-opacity-90 shadow-sm flex items-center gap-2"
        >
          <Plus size={14} />
          إضافة سجل
        </button>
      </div>
    </div>
  );
}
