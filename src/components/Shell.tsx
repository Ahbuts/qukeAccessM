/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Table as TableIcon, 
  Search, 
  Layout, 
  FileCheck, 
  ChevronLeft, 
  ChevronRight,
  Database,
  Plus,
  Trash2,
  Edit,
  Play,
  Save,
  Printer,
  FileDown,
  Calendar as CalendarIcon
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Shell({ children }: { children: React.ReactNode }) {
  const { db, currentObject, setCurrentObject, createNewTable, createNewQuery, createNewForm, createNewMacro, currentView, setCurrentView } = useDatabase();
  const [activeTab, setActiveTab] = useState('Home');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs = ['File', 'Home', 'Create', 'External Data', 'Database Tools'];

  return (
    <div className="flex flex-col h-screen bg-access-bg text-[#333] overflow-hidden select-none font-sans" dir="rtl">
      {/* Title Bar */}
      <div className="h-10 bg-access-maroon text-white flex items-center px-4 justify-between shrink-0 shadow-sm z-50">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-wide">
          <Database size={16} />
          <span>QuickAccess DB - {currentObject.id || 'قاعدة بيانات جديدة'}</span>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <div style={{ display: 'flex', gap: '15px' }}>
            <span className="cursor-pointer hover:opacity-80">&#128190;</span>
            <span className="cursor-pointer hover:opacity-80">&#8634;</span>
            <span className="cursor-pointer hover:opacity-80">&#8635;</span>
          </div>
        </div>
      </div>

      {/* Ribbon */}
      <div className="bg-white border-b border-access-border shrink-0">
        <div className="flex px-5 bg-access-bg border-b border-access-border">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 text-[13px] transition-all cursor-pointer border-b-3 border-transparent",
                activeTab === tab 
                  ? "border-b-access-maroon font-bold text-access-maroon" 
                  : "hover:bg-access-hover text-gray-600"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        
        {/* Ribbon Tools */}
        <div className="flex items-center gap-1 p-2 bg-white h-[90px] overflow-x-auto shadow-inner">
          {activeTab === 'Home' && (
            <>
              <RibbonGroup label="Views">
                <RibbonButton 
                  onClick={() => setCurrentView(currentView === 'datasheet' ? 'design' : 'datasheet')}
                  icon={<Layout size={20} />} 
                  label="View" 
                  sub={currentView === 'datasheet' ? "Design" : "Datasheet"} 
                />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Clipboard">
                <RibbonButton icon={<Edit size={20} />} label="Paste" />
                <div className="flex flex-col gap-1">
                  <RibbonButtonSmall icon={<Edit size={12} />} label="Cut" />
                  <RibbonButtonSmall icon={<Edit size={12} />} label="Copy" />
                </div>
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Sort & Filter">
                <RibbonButton icon={<Plus size={20} />} label="Ascending" />
                <RibbonButton icon={<Trash2 size={20} />} label="Descending" />
                <RibbonButton icon={<Search size={20} />} label="Filter" />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Records">
                <RibbonButton icon={<Plus size={20} />} label="New" />
                <RibbonButton icon={<Save size={20} />} label="Save" />
                <RibbonButton icon={<Trash2 size={20} />} label="Delete" />
              </RibbonGroup>
            </>
          )}

          {activeTab === 'Create' && (
            <>
              <RibbonGroup label="Tables">
                <RibbonButton 
                  onClick={createNewTable}
                  icon={<TableIcon size={20} />} 
                  label="Table" 
                />
                <RibbonButton icon={<Layout size={20} />} label="Table Design" />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Queries">
                <RibbonButton onClick={createNewQuery} icon={<Search size={20} />} label="Query Wizard" />
                <RibbonButton onClick={createNewQuery} icon={<Search size={20} />} label="Query Design" />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Forms">
                <RibbonButton onClick={createNewForm} icon={<FileText size={20} />} label="Form" />
                <RibbonButton onClick={createNewForm} icon={<FileText size={20} />} label="Form Design" />
                <RibbonButton onClick={createNewForm} icon={<FileText size={20} />} label="Blank Form" />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Reports">
                <RibbonButton icon={<FileCheck size={20} />} label="Report" />
                <RibbonButton icon={<FileCheck size={20} />} label="Report Design" />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Views">
                <RibbonButton 
                  onClick={() => setCurrentObject({ type: 'calendar', id: 'main' })}
                  icon={<CalendarIcon size={20} />} 
                  label="Calendar" 
                />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Macros & Code">
                <RibbonButton onClick={createNewMacro} icon={<Play size={20} />} label="Macro" />
                <RibbonButton icon={<Play size={20} />} label="Module" />
              </RibbonGroup>
            </>
          )}

          {activeTab === 'External Data' && (
            <>
              <RibbonGroup label="Import & Link">
                <RibbonButton 
                  onClick={() => setCurrentObject({ type: null, id: 'external-data' })}
                  icon={<FileDown size={20} />} 
                  label="Excel" 
                />
                <RibbonButton 
                  onClick={() => setCurrentObject({ type: null, id: 'external-data' })}
                  icon={<FileDown size={20} />} 
                  label="Text File" 
                />
                <RibbonButton 
                  onClick={() => setCurrentObject({ type: null, id: 'external-data' })}
                  icon={<FileDown size={20} />} 
                  label="XML File" 
                />
              </RibbonGroup>
              <div className="w-[1px] h-12 bg-gray-200 mx-1 self-center" />
              <RibbonGroup label="Export">
                <RibbonButton icon={<FileDown size={20} className="rotate-180" />} label="Excel" />
                <RibbonButton icon={<FileDown size={20} className="rotate-180" />} label="Text File" />
                <RibbonButton icon={<Printer size={20} />} label="PDF/XPS" />
              </RibbonGroup>
            </>
          )}

          {activeTab === 'Database Tools' && (
            <>
              <RibbonGroup label="Relationships">
                <RibbonButton 
                  onClick={() => setCurrentObject({ type: 'relationship', id: 'main' })}
                  icon={<Database size={20} />} 
                  label="Relationships" 
                />
              </RibbonGroup>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Pane */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-access-sidebar border-r border-access-border flex flex-col shrink-0"
            >
              <div className="p-3 bg-access-header border-b border-access-border flex justify-between items-center h-10 shadow-sm">
                <span className="text-[13px] font-bold text-[#333] uppercase">كافة كائنات Access</span>
                <button onClick={() => setSidebarOpen(false)} className="hover:bg-gray-300 p-1 rounded transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-1 space-y-4">
                <NavGroup icon={<TableIcon size={14} />} title="Tables" items={db.tables} type="table" />
                <NavGroup icon={<Search size={14} />} title="Queries" items={db.queries} type="query" />
                <NavGroup icon={<FileText size={14} />} title="Forms" items={db.forms} type="form" />
                <NavGroup icon={<FileCheck size={14} />} title="Macros" items={db.macros} type="macro" />
                <div className="pt-2 mt-2 border-t border-gray-200 space-y-1">
                  <button 
                    onClick={() => setCurrentObject({ type: 'calendar', id: 'main' })}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 text-[12px] font-bold rounded-sm transition-all text-right",
                      currentObject.type === 'calendar' ? "bg-access-maroon text-white" : "text-gray-600 hover:bg-access-hover"
                    )}
                  >
                    <CalendarIcon size={14} />
                    <span>التقويم</span>
                  </button>
                  <button 
                    onClick={() => setCurrentObject({ type: 'relationship', id: 'main' })}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 text-[12px] font-bold rounded-sm transition-all text-right",
                      currentObject.type === 'relationship' ? "bg-access-maroon text-white" : "text-gray-600 hover:bg-access-hover"
                    )}
                  >
                    <Database size={14} />
                    <span>العلاقات</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!sidebarOpen && (
          <button 
            onClick={() => setSidebarOpen(true)}
            className="w-4 bg-white border-l border-access-border hover:bg-gray-100 flex items-center justify-center shrink-0"
          >
            <ChevronLeft size={12} />
          </button>
        )}

        {/* Work Area */}
        <main className="flex-1 overflow-auto bg-white relative">
          <div className="absolute inset-0 flex flex-col">
            {/* Object Tab Bar */}
            <div className="h-8 bg-access-header border-b border-access-border flex items-center px-1 gap-1 shrink-0 overflow-x-auto">
              {currentObject.id && (
                <div className="h-full bg-white px-4 flex items-center gap-3 border-x border-access-border text-[12px] font-bold border-t-2 border-access-maroon relative min-w-[120px]">
                  {currentObject.type === 'table' && <TableIcon size={14} className="text-access-maroon" />}
                  {currentObject.type === 'query' && <Search size={14} className="text-access-maroon" />}
                  {currentObject.type === 'macro' && <FileCheck size={14} className="text-access-maroon" />}
                  {currentObject.type === 'calendar' && <CalendarIcon size={14} className="text-access-maroon" />}
                  {currentObject.type === 'relationship' && <Database size={14} className="text-access-maroon" />}
                  <span>
                    {currentObject.type === 'relationship' ? 'العلاقات' : 
                     currentObject.type === 'calendar' ? 'التقويم' :
                     db.tables.find(t => t.id === currentObject.id)?.name || 
                     db.queries.find(q => q.id === currentObject.id)?.name || 
                     db.forms.find(f => f.id === currentObject.id)?.name ||
                     db.macros.find(m => m.id === currentObject.id)?.name ||
                     'كائن'}
                  </span>
                  <button className="text-gray-300 hover:text-red-500 mr-auto p-1 font-normal text-lg leading-none">×</button>
                </div>
              )}
            </div>
            
            <div className="flex-1 overflow-auto">
              {children}
            </div>
          </div>
        </main>
      </div>

      {/* Status Bar */}
      <div className="h-[25px] bg-access-maroon text-white flex items-center px-3 justify-between shrink-0 text-[11px] font-medium z-50">
        <div className="flex items-center gap-4">
          <span>{currentObject.type ? `${currentObject.type} View` : 'جاهز'}</span>
          <div className="w-[1px] h-3 bg-white/30" />
          <span>CAP LOCKS</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="opacity-60 text-[9px] ml-2">© 2026 bdllhhusien@gmail.com</span>
          <div className="flex gap-2 items-center opacity-80">
            <Layout size={12} />
            <Search size={12} />
            <TableIcon size={12} />
          </div>
          <span>عرض ورقة البيانات | نمط التصميم</span>
        </div>
      </div>
    </div>
  );
}

function RibbonGroup({ label, children }: { label: string, children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center border-r border-gray-200 px-3 last:border-0 relative pb-4 pt-1">
      <div className="flex items-start gap-1 flex-1">
        {children}
      </div>
      <span className="absolute bottom-0 text-[10px] text-gray-400 font-medium">{label}</span>
    </div>
  );
}

function RibbonButton({ icon, label, sub, onClick }: { icon: React.ReactNode, label: string, sub?: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center min-w-[64px] h-[70px] p-2 hover:bg-access-hover hover:text-access-maroon rounded transition-all group"
    >
      <div className="text-gray-500 group-hover:text-access-maroon transition-colors">{icon}</div>
      <span className="text-[12px] mt-1 font-medium leading-tight text-center whitespace-nowrap">{label}</span>
      {sub && <span className="text-[10px] text-gray-400 group-hover:text-access-maroon/60 leading-none">{sub}</span>}
    </button>
  );
}

function RibbonButtonSmall({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex items-center gap-1.5 px-2 py-0.5 hover:bg-[#ffe4e1] rounded-sm group">
      <div className="text-gray-500 group-hover:text-[#a2192e]">{icon}</div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

function NavGroup({ icon, title, items, type }: { icon: React.ReactNode, title: string, items: any[], type: any }) {
  const { setCurrentObject, currentObject } = useDatabase();
  const [expanded, setExpanded] = useState(true);

  return (
    <div>
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 p-1 hover:bg-gray-100 rounded text-xs font-bold text-gray-700 uppercase"
      >
        <div className={cn("transition-transform", !expanded && "-rotate-90")}>
          <ChevronRight size={10} />
        </div>
        {icon}
        <span>{title}</span>
      </button>
      {expanded && (
        <div className="mt-1 space-y-0.5">
          {items.map((item: any) => (
            <button
              key={item.id}
              onClick={() => setCurrentObject({ type, id: item.id })}
              className={cn(
                "w-full text-left px-4 py-2 text-[13px] transition-all truncate flex items-center gap-2",
                currentObject.id === item.id 
                  ? "bg-access-header text-[#333] font-bold" 
                  : "hover:bg-access-hover text-gray-700"
              )}
            >
              <span className="text-access-maroon font-bold text-sm leading-none">⊟</span>
              {item.name}
            </button>
          ))}
          {items.length === 0 && (
            <div className="text-[10px] text-gray-400 italic px-2 py-1">No {title.toLowerCase()}</div>
          )}
        </div>
      )}
    </div>
  );
}
