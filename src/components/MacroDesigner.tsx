/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDatabase } from '../store/DatabaseContext';
import { Play, Plus, Trash2, Box, Command, Settings, ChevronDown, ChevronUp, Search, Info } from 'lucide-react';
import { MacroAction, Macro } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type ParamType = 'text' | 'number' | 'table' | 'form' | 'query' | 'options';

interface ActionDefinition {
  action: MacroAction['action'];
  category: 'Navigation' | 'User Interface' | 'Data & Operations' | 'Logic';
  description: string;
  params: {
    name: string;
    type: ParamType;
    options?: string[];
    description: string;
  }[];
}

const ACTION_CATALOG: ActionDefinition[] = [
  {
    action: 'MessageBox',
    category: 'User Interface',
    description: 'Displays a message box containing a warning or informational message.',
    params: [
      { name: 'Message', type: 'text', description: 'The text to display in the message box.' },
      { name: 'Beep', type: 'options', options: ['Yes', 'No'], description: 'Whether to sound a beep when the message box is displayed.' },
      { name: 'Type', type: 'options', options: ['None', 'Information', 'Warning', 'Critical'], description: 'The type of message box.' }
    ]
  },
  {
    action: 'OpenTable',
    category: 'Navigation',
    description: 'Opens a table in Datasheet view, Design view, or Print Preview.',
    params: [
      { name: 'TableName', type: 'table', description: 'The name of the table to open.' },
      { name: 'View', type: 'options', options: ['Datasheet', 'Design', 'Print Preview'], description: 'The view in which to open the table.' }
    ]
  },
  {
    action: 'OpenForm',
    category: 'Navigation',
    description: 'Opens a form in Form view, Design view, or Print Preview.',
    params: [
      { name: 'FormName', type: 'form', description: 'The name of the form to open.' },
      { name: 'View', type: 'options', options: ['Form', 'Design', 'Print Preview'], description: 'The view in which to open the form.' }
    ]
  },
  {
    action: 'RunSQL',
    category: 'Data & Operations',
    description: 'Executes an SQL statement using the RunSQL action.',
    params: [
      { name: 'SQLStatement', type: 'text', description: 'The SQL statement to execute.' },
      { name: 'UseTransaction', type: 'options', options: ['Yes', 'No'], description: 'Whether to execute the SQL statement in a transaction.' }
    ]
  },
  {
    action: 'Beep',
    category: 'User Interface',
    description: 'Sounds a beep.',
    params: []
  },
  {
    action: 'CloseWindow',
    category: 'User Interface',
    description: 'Closes a specified window, or the active window if none is specified.',
    params: [
      { name: 'ObjectType', type: 'options', options: ['Table', 'Form', 'Query', 'Macro'], description: 'The type of object to close.' },
      { name: 'ObjectName', type: 'text', description: 'The name of the object to close.' }
    ]
  },
  {
    action: 'GoToRecord',
    category: 'Navigation',
    description: 'Makes the specified record the active record in the object.',
    params: [
      { name: 'Record', type: 'options', options: ['Next', 'Previous', 'First', 'Last', 'New'], description: 'The record to move to.' },
      { name: 'Offset', type: 'number', description: 'The specific record number or offset.' }
    ]
  }
];

export default function MacroDesigner() {
  const { db, currentObject, updateMacro } = useDatabase();
  const macro = db.macros.find(m => m.id === currentObject.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedActionIndex, setSelectedActionIndex] = useState<number | null>(null);

  if (!macro) return null;

  const addAction = (def: ActionDefinition) => {
    const defaultParams: Record<string, any> = {};
    def.params.forEach(p => {
      if (p.type === 'options' && p.options) defaultParams[p.name] = p.options[0];
      else if (p.type === 'number') defaultParams[p.name] = 0;
      else defaultParams[p.name] = '';
    });

    const newAction: MacroAction = {
      id: 'act_' + Date.now(),
      action: def.action,
      params: defaultParams
    };

    updateMacro({
      ...macro,
      actions: [...macro.actions, newAction]
    });
  };

  const removeAction = (id: string) => {
    updateMacro({
      ...macro,
      actions: macro.actions.filter(a => a.id !== id)
    });
  };

  const updateParam = (actionId: string, key: string, value: any) => {
    updateMacro({
      ...macro,
      actions: macro.actions.map(a => 
        a.id === actionId ? { ...a, params: { ...a.params, [key]: value } } : a
      )
    });
  };

  const moveAction = (index: number, direction: 'up' | 'down') => {
    const newActions = [...macro.actions];
    if (direction === 'up' && index > 0) {
      [newActions[index], newActions[index - 1]] = [newActions[index - 1], newActions[index]];
    } else if (direction === 'down' && index < newActions.length - 1) {
      [newActions[index], newActions[index + 1]] = [newActions[index + 1], newActions[index]];
    }
    updateMacro({ ...macro, actions: newActions });
  };

  const filteredCatalog = ACTION_CATALOG.filter(a => 
    a.action.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex bg-[#f5f5f5] overflow-hidden font-sans">
      {/* Left: action List (Macro steps) */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-access-border">
        <div className="h-10 bg-access-header border-b border-access-border flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-2">
            <Settings size={16} className="text-access-maroon" />
            <h2 className="text-[13px] font-bold text-[#333] uppercase">محرر الماكرو: {macro.name}</h2>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 bg-access-maroon text-white px-3 py-1 rounded-sm text-[11px] font-bold hover:bg-opacity-90 transition-all shadow-sm">
              <Play size={12} fill="currentColor" /> تشغيل
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          <AnimatePresence initial={false}>
            {macro.actions.map((action, index) => {
              const def = ACTION_CATALOG.find(d => d.action === action.action);
              const isSelected = selectedActionIndex === index;

              return (
                <motion.div 
                  key={action.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "bg-white border shadow-sm rounded-sm transition-all overflow-hidden",
                    isSelected ? "border-access-maroon ring-1 ring-access-maroon/20" : "border-access-border"
                  )}
                  onClick={() => setSelectedActionIndex(index)}
                >
                  <div className={cn(
                    "px-4 py-2 flex items-center justify-between",
                    isSelected ? "bg-access-maroon/5" : "bg-gray-50/50"
                  )}>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-access-maroon rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                        {index + 1}
                      </div>
                      <span className="text-[12px] font-bold text-[#333]">{action.action}</span>
                      {def && <span className="text-[10px] text-gray-400 font-medium">({def.category})</span>}
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); moveAction(index, 'up'); }}
                        className="p-1 hover:bg-gray-200 text-gray-500 rounded disabled:opacity-30"
                        disabled={index === 0}
                      >
                        <ChevronUp size={14} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); moveAction(index, 'down'); }}
                        className="p-1 hover:bg-gray-200 text-gray-400 rounded disabled:opacity-30"
                        disabled={index === macro.actions.length - 1}
                      >
                        <ChevronDown size={14} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeAction(action.id); }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded ml-2"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isSelected && def && (
                    <div className="p-4 bg-white border-t border-access-border/50 space-y-4">
                      <p className="text-[11px] text-gray-500 italic mb-2 flex items-center gap-1.5 bg-blue-50/50 p-2 rounded">
                        <Info size={12} className="text-blue-500" />
                        {def.description}
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {def.params.map(param => (
                          <div key={param.name} className="space-y-1.5">
                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex justify-between">
                              {param.name}
                              <span className="text-[9px] font-normal lowercase opacity-60">[{param.type}]</span>
                            </label>
                            
                            <ParamInput 
                              param={param} 
                              value={action.params[param.name]} 
                              onChange={(val) => updateParam(action.id, param.name, val)}
                              db={db}
                            />
                            
                            <p className="text-[10px] text-gray-400 leading-tight">{param.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {macro.actions.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-access-border rounded-sm bg-white/50">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                <Command size={32} />
              </div>
              <h3 className="text-sm font-bold text-gray-500">لا يوجد إجراءات في هذا الماكرو</h3>
              <p className="text-xs text-gray-400 mt-1">ابدأ بإضافة إجراء من القائمة الجانبية</p>
            </div>
          )}
        </div>
      </div>

      {/* Right: Action Catalog */}
      <div className="w-[300px] flex flex-col bg-access-sidebar shrink-0 border-l border-access-border">
        <div className="h-10 bg-access-header border-b border-access-border px-4 flex items-center gap-2">
          <Box size={16} className="text-access-maroon" />
          <h2 className="text-[13px] font-bold text-[#333]">كتالوج الإجراءات</h2>
        </div>
        
        <div className="p-3 border-b border-access-border bg-white">
          <div className="relative">
            <Search className="absolute left-2 top-1.5 text-gray-300" size={14} />
            <input 
              className="w-full bg-access-bg border border-access-border rounded-sm pl-8 pr-3 py-1.5 text-[12px] focus:border-access-maroon outline-none transition-all"
              placeholder="بحث عن إجراء..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto p-2">
          {['Navigation', 'User Interface', 'Data & Operations', 'Logic'].map(category => {
            const actions = filteredCatalog.filter(a => a.category === category);
            if (actions.length === 0) return null;

            return (
              <div key={category} className="mb-4">
                <h3 className="px-3 py-1 text-[10px] font-black text-access-maroon uppercase tracking-widest bg-access-maroon/5 rounded-sm mb-1">
                  {category}
                </h3>
                <div className="space-y-0.5">
                  {actions.map(action => (
                    <button 
                      key={action.action}
                      onClick={() => addAction(action)}
                      className="w-full text-right px-3 py-2 text-[12px] text-gray-600 hover:bg-access-maroon hover:text-white rounded transition-all group flex items-center justify-between"
                      dir="rtl"
                    >
                      <span>{action.action}</span>
                      <Plus size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          
          {filteredCatalog.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-xs italic">
              لم يتم العثور على نتائج
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ParamInput({ param, value, onChange, db }: { 
  param: ActionDefinition['params'][0], 
  value: any, 
  onChange: (val: any) => void,
  db: any 
}) {
  if (param.type === 'options') {
    return (
      <select 
        className="w-full border border-access-border rounded-sm px-3 py-1.5 text-xs font-bold bg-white focus:border-access-maroon outline-none cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {param.options?.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }

  if (param.type === 'table') {
    return (
      <select 
        className="w-full border border-access-border rounded-sm px-3 py-1.5 text-xs font-bold bg-white focus:border-access-maroon outline-none cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">[Select Table]</option>
        {db.tables.map((t: any) => (
          <option key={t.id} value={t.name}>{t.name}</option>
        ))}
      </select>
    );
  }

  if (param.type === 'form') {
    return (
      <select 
        className="w-full border border-access-border rounded-sm px-3 py-1.5 text-xs font-bold bg-white focus:border-access-maroon outline-none cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">[Select Form]</option>
        {db.forms.map((f: any) => (
          <option key={f.id} value={f.name}>{f.name}</option>
        ))}
      </select>
    );
  }

  return (
    <input 
      type={param.type === 'number' ? 'number' : 'text'}
      className="w-full border border-access-border rounded-sm px-3 py-1.5 text-xs font-bold focus:border-access-maroon outline-none transition-all"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={`Enter ${param.name.toLowerCase()}...`}
    />
  );
}
