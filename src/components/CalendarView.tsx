/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Filter, Table as TableIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function CalendarView() {
  const { db } = useDatabase();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTableId, setSelectedTableId] = useState<string>(db.tables[0]?.id || '');

  const table = db.tables.find(t => t.id === selectedTableId);
  const dateFields = useMemo(() => table?.fields.filter(f => f.type === 'Date/Time') || [], [table]);
  const [selectedFieldId, setSelectedFieldId] = useState<string>(dateFields[0]?.id || '');

  const field = table?.fields.find(f => f.id === selectedFieldId);

  // Calendar Logic
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const monthName = currentDate.toLocaleString('ar-EG', { month: 'long' });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const records = useMemo(() => {
    if (!table || !field) return [];
    return table.data.filter(row => {
      const val = row[field.name];
      if (!val) return false;
      const d = new Date(val);
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }, [table, field, month, year]);

  const days = [];
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  // Fill empty slots
  for (let i = 0; i < startDay; i++) {
    days.push(null);
  }

  // Fill actual days
  for (let i = 1; i <= totalDays; i++) {
    days.push(i);
  }

  return (
    <div className="h-full flex flex-col bg-white font-sans" dir="rtl">
      {/* Utility Bar */}
      <div className="p-4 border-b border-access-border bg-access-header flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <CalendarIcon size={18} className="text-access-maroon" />
          <h2 className="text-[13px] font-black text-[#333] uppercase">عرض التقويم</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-gray-500 uppercase">الجدول:</span>
            <select 
              value={selectedTableId}
              onChange={(e) => {
                const tid = e.target.value;
                setSelectedTableId(tid);
                const t = db.tables.find(t => t.id === tid);
                const df = t?.fields.filter(f => f.type === 'Date/Time') || [];
                setSelectedFieldId(df[0]?.id || '');
              }}
              className="border border-access-border rounded-sm px-2 py-1 text-[11px] font-bold outline-none focus:border-access-maroon"
            >
              {db.tables.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-gray-500 uppercase">الحقل:</span>
            <select 
              value={selectedFieldId}
              onChange={(e) => setSelectedFieldId(e.target.value)}
              className="border border-access-border rounded-sm px-2 py-1 text-[11px] font-bold outline-none focus:border-access-maroon"
              disabled={dateFields.length === 0}
            >
              {dateFields.length > 0 ? (
                dateFields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)
              ) : (
                <option value="">لا يوجد حقول تاريخ</option>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Calendar Header */}
      <div className="p-6 bg-white flex items-center justify-between border-b border-access-border">
        <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronRight size={24} className="text-access-maroon" />
        </button>
        <div className="text-center">
          <h3 className="text-2xl font-black text-[#333] tracking-tighter">{monthName} {year}</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
            {records.length} سجلات في هذا الشهر
          </p>
        </div>
        <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-access-maroon" />
        </button>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 bg-gray-50 border-b border-access-border">
        {['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(day => (
          <div key={day} className="py-2 text-center text-[11px] font-black text-gray-500 uppercase tracking-widest border-l border-access-border last:border-l-0">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="flex-1 overflow-auto bg-access-bg grid grid-cols-7 auto-rows-[1fr] min-h-0">
        {days.map((day, idx) => {
          const dayRecords = day ? records.filter(r => {
            const d = new Date(r[field?.name || '']);
            return d.getDate() === day;
          }) : [];

          return (
            <div 
              key={idx} 
              className={cn(
                "border-l border-b border-access-border min-h-[100px] p-2 transition-colors flex flex-col group",
                day ? "bg-white hover:bg-access-hover" : "bg-access-bg/50"
              )}
            >
              {day && (
                <>
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "text-[13px] font-black w-7 h-7 flex items-center justify-center rounded-full transition-all",
                      dayRecords.length > 0 ? "bg-access-maroon text-white" : "text-gray-400 group-hover:text-access-maroon"
                    )}>
                      {day}
                    </span>
                  </div>
                  <div className="space-y-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                    {dayRecords.map((rec, rIdx) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={rIdx} 
                        className="text-[10px] p-1.5 bg-access-header border-r-2 border-access-maroon shadow-sm rounded-sm truncate font-bold text-[#333] hover:bg-white transition-colors cursor-pointer"
                      >
                        {rec.FullName || rec.OrderID || rec.ID || 'سجل'}
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
