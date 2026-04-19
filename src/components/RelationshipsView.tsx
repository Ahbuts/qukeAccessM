/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import { Plus, Trash2, Database, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { Relationship } from '../types';
import { cn } from '../lib/utils';

export default function RelationshipsView() {
  const { db, addRelationship, deleteRelationship } = useDatabase();
  const [newRel, setNewRel] = useState<Partial<Relationship>>({
    type: 'one-to-many'
  });

  const fromTable = db.tables.find(t => t.id === newRel.fromTableId);
  const toTable = db.tables.find(t => t.id === newRel.toTableId);
  const fromField = fromTable?.fields.find(f => f.id === newRel.fromFieldId);
  const toField = toTable?.fields.find(f => f.id === newRel.toFieldId);

  const typeMismatch = fromField && toField && fromField.type !== toField.type;
  const isFromNotPK = fromField && !fromField.primaryKey;
  const sameTableSameField = newRel.fromTableId === newRel.toTableId && newRel.fromFieldId === newRel.toFieldId;

  const isValid = newRel.fromTableId && 
                  newRel.fromFieldId && 
                  newRel.toTableId && 
                  newRel.toFieldId && 
                  !typeMismatch && 
                  !sameTableSameField;

  const handleAdd = () => {
    if (isValid && newRel.type) {
      addRelationship({
        id: 'rel_' + Date.now(),
        fromTableId: newRel.fromTableId!,
        fromFieldId: newRel.fromFieldId!,
        toTableId: newRel.toTableId!,
        toFieldId: newRel.toFieldId!,
        type: newRel.type as any
      });
      setNewRel({ type: 'one-to-many' });
    }
  };

  return (
    <div className="h-full flex flex-col bg-access-bg font-sans" dir="rtl">
      <div className="p-6 bg-white border-b border-access-border shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Database size={24} className="text-access-maroon" />
          <h2 className="text-xl font-black text-[#333] tracking-tighter">إدارة العلاقات بين الجداول</h2>
        </div>

        <div className="bg-access-bg p-6 border border-access-border rounded-sm relative overflow-hidden">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">إنشاء علاقة جديدة</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase">الجدول الأساسي (الرأس)</label>
              <select 
                className="w-full border border-access-border rounded-sm px-3 py-2 text-xs font-bold bg-white outline-none focus:border-access-maroon shadow-sm"
                value={newRel.fromTableId || ''}
                onChange={(e) => setNewRel({ ...newRel, fromTableId: e.target.value, fromFieldId: '' })}
              >
                <option value="">[اختر جدول]</option>
                {db.tables.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase">حقل المفتاح</label>
              <select 
                className="w-full border border-access-border rounded-sm px-3 py-2 text-xs font-bold bg-white outline-none focus:border-access-maroon shadow-sm"
                value={newRel.fromFieldId || ''}
                onChange={(e) => setNewRel({ ...newRel, fromFieldId: e.target.value })}
                disabled={!fromTable}
              >
                <option value="">[اختر حقل]</option>
                {fromTable?.fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>

            <div className="flex flex-col items-center justify-center pb-2">
              <LinkIcon size={20} className="text-access-maroon opacity-40" />
              <select 
                className="mt-2 text-[10px] font-bold text-access-maroon bg-transparent outline-none cursor-pointer hover:underline"
                value={newRel.type}
                onChange={(e) => setNewRel({ ...newRel, type: e.target.value as any })}
              >
                <option value="one-to-many">رأس إلى أطراف (1:N)</option>
                <option value="one-to-one">رأس إلى رأس (1:1)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase">الجدول المرتبط (الأطراف)</label>
              <select 
                className="w-full border border-access-border rounded-sm px-3 py-2 text-xs font-bold bg-white outline-none focus:border-access-maroon shadow-sm"
                value={newRel.toTableId || ''}
                onChange={(e) => setNewRel({ ...newRel, toTableId: e.target.value, toFieldId: '' })}
              >
                <option value="">[اختر جدول]</option>
                {db.tables.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase">الحقل المرتبط</label>
              <select 
                className="w-full border border-access-border rounded-sm px-3 py-2 text-xs font-bold bg-white outline-none focus:border-access-maroon shadow-sm"
                value={newRel.toFieldId || ''}
                onChange={(e) => setNewRel({ ...newRel, toFieldId: e.target.value })}
                disabled={!toTable}
              >
                <option value="">[اختر حقل]</option>
                {toTable?.fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>

            <div className="md:col-start-5">
              {typeMismatch && (
                <div className="absolute top-0 right-0 left-0 bg-red-50 text-red-600 text-[10px] font-bold p-1 border-t border-red-200 text-center animate-pulse">
                  ⚠️ أنواع الحقول غير متوافقة ({fromField?.type} → {toField?.type})
                </div>
              )}
              {sameTableSameField && (
                <div className="absolute top-0 right-0 left-0 bg-red-50 text-red-600 text-[10px] font-bold p-1 border-t border-red-200 text-center">
                  ⚠️ لا يمكن ربط الحقل بنفسه
                </div>
              )}
              {isFromNotPK && !typeMismatch && (
                <div className="mb-2 text-[10px] font-bold text-amber-600 text-center">
                  ⚠️ تنبيه: الحقل الأساسي ليس مفتاحاً أساسياً
                </div>
              )}
              <button 
                onClick={handleAdd}
                disabled={!isValid}
                className={cn(
                  "w-full py-2 rounded-sm font-black text-xs uppercase tracking-widest shadow-md transition-all flex items-center justify-center gap-2",
                  isValid 
                    ? "bg-access-maroon text-white hover:bg-opacity-90" 
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                )}
              >
                <Plus size={16} /> إنشاء العلاقة
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-4">
        <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
          العلاقات النشطة ({db.relationships.length})
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {db.relationships.map(rel => {
            const table1 = db.tables.find(t => t.id === rel.fromTableId);
            const table2 = db.tables.find(t => t.id === rel.toTableId);
            const field1 = table1?.fields.find(f => f.id === rel.fromFieldId);
            const field2 = table2?.fields.find(f => f.id === rel.toFieldId);

            return (
              <div key={rel.id} className="bg-white border border-access-border p-4 rounded-sm shadow-sm flex items-center justify-between group">
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">{table1?.name}</div>
                    <div className="text-[13px] font-black text-access-maroon">{field1?.name}</div>
                  </div>
                  
                  <div className="flex flex-col items-center gap-1 opacity-50">
                    <span className="text-[10px] font-black text-gray-300">
                      {rel.type === 'one-to-many' ? '1:N' : '1:1'}
                    </span>
                    <div className="w-12 h-[1px] bg-access-border relative">
                       <div className="absolute top-1/2 left-0 w-1 h-1 bg-access-maroon rounded-full -translate-y-1/2" />
                       <div className="absolute top-1/2 right-0 w-1 h-1 bg-access-maroon rounded-full -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="text-left">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">{table2?.name}</div>
                    <div className="text-[13px] font-black text-access-maroon">{field2?.name}</div>
                  </div>
                </div>

                <button 
                  onClick={() => deleteRelationship(rel.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 text-red-500 rounded transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}

          {db.relationships.length === 0 && (
            <div className="col-span-full py-20 bg-white border-2 border-dashed border-access-border rounded-sm flex flex-col items-center justify-center text-gray-300">
              <LinkIcon size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-bold uppercase tracking-widest">لم يتم تحديد أي علاقات حتى الآن</p>
            </div>
          )}
        </div>

        <div className="bg-blue-50/50 p-4 border border-blue-100 rounded-sm flex items-start gap-3 mt-8">
           <AlertCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
           <div className="space-y-1">
             <h4 className="text-[12px] font-black text-blue-700 uppercase tracking-tight">حول العلاقات في QuickAccess</h4>
             <p className="text-[11px] text-blue-600 leading-relaxed font-bold">
               تساعد العلاقات في الحفاظ على تكامل البيانات (Referential Integrity). 
               علاقة **رأس إلى أطراف** تعني أن سجلاً واحداً في الجدول الأول قد يرتبط بعدة سجلات في الجدول الثاني.
               علاقة **رأس إلى رأس** تعني ارتباط سجل واحد بسجل واحد فقط في الجدول المقابل.
             </p>
           </div>
        </div>
      </div>
    </div>
  );
}
