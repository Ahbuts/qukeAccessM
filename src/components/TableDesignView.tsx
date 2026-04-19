/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import { Trash2, Plus, Key } from 'lucide-react';
import { FieldType } from '../types';

export default function TableDesignView() {
  const { db, currentObject, updateTable } = useDatabase();
  const table = db.tables.find(t => t.id === currentObject.id);

  if (!table) return null;

  const updateField = (fieldId: string, updates: any) => {
    const field = table.fields.find(f => f.id === fieldId);
    if (!field) return;

    let newData = [...table.data];
    if (updates.name && updates.name !== field.name) {
      newData = table.data.map(row => {
        const { [field.name]: oldValue, ...rest } = row;
        return { ...rest, [updates.name]: oldValue };
      });
    }

    const newFields = table.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f);
    updateTable({ ...table, fields: newFields, data: newData });
  };

  const addField = () => {
    const name = 'Field' + (table.fields.length + 1);
    const newField = {
      id: 'f' + Date.now(),
      name,
      type: 'Text' as FieldType
    };
    const newData = table.data.map(row => ({
      ...row,
      [name]: ''
    }));
    updateTable({ ...table, fields: [...table.fields, newField], data: newData });
  };

  const deleteField = (id: string) => {
    const field = table.fields.find(f => f.id === id);
    if (!field) return;

    const newData = table.data.map(row => {
      const { [field.name]: _, ...rest } = row;
      return rest;
    });

    updateTable({ ...table, fields: table.fields.filter(f => f.id !== id), data: newData });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-access-border bg-access-header flex justify-between items-center shadow-sm">
        <h2 className="text-[13px] font-bold text-[#333] uppercase">نمط التصميم: {table.name}</h2>
        <button 
          onClick={addField}
          className="flex items-center gap-2 bg-access-maroon text-white px-4 py-1.5 rounded-sm text-xs font-bold hover:bg-opacity-90 transition-all shadow-sm"
        >
          <Plus size={14} /> إضافة حقل
        </button>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead className="sticky top-0 bg-[#F9F9F9] text-gray-500 font-normal">
            <tr>
              <th className="w-8 border border-access-border font-normal">*</th>
              <th className="border border-access-border px-4 py-2 text-left w-1/3 font-normal">اسم الحقل</th>
              <th className="border border-access-border px-4 py-2 text-left w-1/4 font-normal">نوع البيانات</th>
              <th className="border border-access-border px-4 py-2 text-left font-normal">الوصف</th>
              <th className="w-20 border border-access-border font-normal">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {table.fields.map((field) => (
              <tr key={field.id} className="hover:bg-access-hover transition-colors">
                <td className="border border-access-border text-center">
                  {field.primaryKey && <Key size={12} className="text-yellow-600 inline" />}
                </td>
                <td className="border border-access-border p-0">
                  <input 
                    className="w-full h-full px-4 py-1.5 outline-none bg-transparent"
                    value={field.name}
                    onChange={(e) => updateField(field.id, { name: e.target.value })}
                  />
                </td>
                <td className="border border-access-border p-0">
                  <select 
                    className="w-full h-full px-4 py-1.5 outline-none bg-transparent appearance-none cursor-pointer"
                    value={field.type}
                    onChange={(e) => updateField(field.id, { type: e.target.value })}
                  >
                    <option>Text</option>
                    <option>Number</option>
                    <option>Date/Time</option>
                    <option>Currency</option>
                    <option>Yes/No</option>
                  </select>
                </td>
                <td className="border border-access-border p-0">
                  <input className="w-full h-full px-4 py-1.5 outline-none bg-transparent" placeholder="وصف اختياري..." />
                </td>
                <td className="border border-access-border text-center p-1">
                  <button onClick={() => deleteField(field.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded transition-colors">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-5 bg-access-sidebar border-t border-access-border h-48 shadow-inner overflow-y-auto">
        <h3 className="text-xs font-bold text-gray-500 mb-4 uppercase tracking-wider">خصائص الحقل</h3>
        <div className="grid grid-cols-2 gap-8 text-[12px]">
          <div className="space-y-3">
            <div className="flex justify-between border-b border-access-border/30 pb-1">
              <span className="text-gray-500">حجم الحقل</span>
              <span className="font-mono text-[#333]">255</span>
            </div>
            <div className="flex justify-between border-b border-access-border/30 pb-1">
              <span className="text-gray-500">مطلوب</span>
              <span className="font-mono text-[#333]">لا</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between border-b border-access-border/30 pb-1">
              <span className="text-gray-500">مفهرس</span>
              <span className="font-mono text-[#333]">لا</span>
            </div>
            <div className="flex justify-between border-b border-access-border/30 pb-1">
              <span className="text-gray-500">القيمة الافتراضية</span>
              <span className="font-mono text-[#333]">N/A</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
