/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Database } from 'lucide-react';
import { DatabaseProvider, useDatabase } from './store/DatabaseContext';
import Shell from './components/Shell';
import DatasheetView from './components/DatasheetView';
import TableDesignView from './components/TableDesignView';
import ImportExportPanel from './components/ImportExportPanel';
import QueryEditor from './components/QueryEditor';
import MacroDesigner from './components/MacroDesigner';
import FormView from './components/FormView';
import RelationshipsView from './components/RelationshipsView';
import CalendarView from './components/CalendarView';

function WorkArea() {
  const { currentObject, currentView } = useDatabase();

  if (currentObject.id === 'external-data') {
    return <ImportExportPanel />;
  }

  switch (currentObject.type) {
    case 'table':
      return currentView === 'design' ? <TableDesignView /> : <DatasheetView />;
    case 'query':
      return <QueryEditor />;
    case 'macro':
      return <MacroDesigner />;
    case 'form':
      return <FormView />;
    case 'relationship':
      return <RelationshipsView />;
    case 'calendar' as any:
      return <CalendarView />;
    default:
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4">
          <div className="p-12 border-2 border-dashed border-gray-200 rounded-3xl text-center max-w-md">
            <h3 className="text-lg font-bold text-gray-500 mb-2">No Object Open</h3>
            <p className="text-sm">Create a new table or query from the ribbon to get started with your database application.</p>
          </div>
        </div>
      );
  }
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [password, setPassword] = React.useState('');

  if (!isLoggedIn) {
    return (
      <div className="h-screen bg-access-maroon flex items-center justify-center p-4 font-sans">
        <div className="bg-white p-10 rounded-sm shadow-2xl w-full max-w-md border-t-8 border-access-maroon">
          <div className="flex flex-col items-center gap-4 mb-10">
            <div className="w-20 h-20 bg-access-maroon rounded-full flex items-center justify-center text-white shadow-lg overflow-hidden border-4 border-white">
              <Database size={40} />
            </div>
            <h1 className="text-3xl font-black text-[#333] tracking-tighter">QUICKACCESS DB</h1>
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Database Login</p>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Password</label>
              <input 
                type="password" 
                className="w-full border border-access-border rounded-sm px-4 py-3 outline-none focus:border-access-maroon transition-all bg-access-bg"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setIsLoggedIn(true)}
              />
            </div>
            <button 
              onClick={() => setIsLoggedIn(true)}
              className="w-full bg-access-maroon text-white py-4 rounded-sm font-bold uppercase tracking-widest hover:bg-opacity-90 active:scale-[0.98] transition-all shadow-md"
            >
              Open Database
            </button>
          </div>
          <div className="mt-10 text-center border-t border-gray-100 pt-6">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mb-1">© 2026 bdllhhusien@gmail.com</p>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Compatible with Android 10+ | Microsoft Access Inspired</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DatabaseProvider>
      <Shell>
        <WorkArea />
      </Shell>
    </DatabaseProvider>
  );
}
