/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DatabaseState, Table, Query, Form, Macro, Relationship } from '../types';

interface DatabaseContextType {
  db: DatabaseState;
  addTable: (table: Table) => void;
  updateTable: (table: Table) => void;
  deleteTable: (id: string) => void;
  addQuery: (query: Query) => void;
  addForm: (form: Form) => void;
  addMacro: (macro: Macro) => void;
  updateMacro: (macro: Macro) => void;
  deleteMacro: (id: string) => void;
  addRelationship: (rel: Relationship) => void;
  deleteRelationship: (id: string) => void;
  currentObject: { type: 'table' | 'query' | 'form' | 'macro' | 'relationship' | 'report' | 'calendar' | null, id: string | null };
  currentView: 'datasheet' | 'design' | 'sql';
  setCurrentObject: (obj: { type: 'table' | 'query' | 'form' | 'macro' | 'report' | 'calendar' | null, id: string | null }) => void;
  setCurrentView: (view: 'datasheet' | 'design' | 'sql') => void;
  createNewTable: () => void;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

const INITIAL_DATA: DatabaseState = {
  tables: [
    {
      id: 't1',
      name: 'Customers',
      fields: [
        { id: 'f1', name: 'ID', type: 'Number', primaryKey: true },
        { id: 'f2', name: 'FullName', type: 'Text' },
        { id: 'f3', name: 'Email', type: 'Text' },
        { id: 'f4', name: 'Balance', type: 'Currency' }
      ],
      data: [
        { ID: 1, FullName: 'Ahmed Ali', Email: 'ahmed@example.com', Balance: 1500.50 },
        { ID: 2, FullName: 'Sara Mohammed', Email: 'sara@example.com', Balance: 2300.00 }
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: 't2',
      name: 'Orders',
      fields: [
        { id: 'f1', name: 'OrderID', type: 'Number', primaryKey: true },
        { id: 'f2', name: 'CustomerID', type: 'Number' },
        { id: 'f3', name: 'OrderDate', type: 'Date/Time' },
        { id: 'f4', name: 'Total', type: 'Currency' }
      ],
      data: [
        { OrderID: 101, CustomerID: 1, OrderDate: '2023-10-01', Total: 250.00 },
        { OrderID: 102, CustomerID: 1, OrderDate: '2023-10-05', Total: 120.00 }
      ],
      createdAt: new Date().toISOString()
    }
  ],
  queries: [],
  forms: [],
  macros: [],
  relationships: [],
  reports: []
};

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DatabaseState>(() => {
    const saved = localStorage.getItem('access_lite_db');
    if (!saved) return INITIAL_DATA;
    try {
      const parsed = JSON.parse(saved);
      return {
        ...INITIAL_DATA,
        ...parsed,
        tables: parsed.tables || INITIAL_DATA.tables,
        queries: parsed.queries || [],
        forms: parsed.forms || [],
        macros: parsed.macros || [],
        relationships: parsed.relationships || [],
        reports: parsed.reports || []
      };
    } catch (e) {
      console.error('Failed to load database from localStorage', e);
      return INITIAL_DATA;
    }
  });

  const [currentObject, setCurrentObject] = useState<{ type: 'table' | 'query' | 'form' | 'macro' | 'relationship' | 'report' | 'calendar' | null, id: string | null }>({
    type: 'table',
    id: 't1'
  });

  const [currentView, setCurrentView] = useState<'datasheet' | 'design' | 'sql'>('datasheet');

  useEffect(() => {
    localStorage.setItem('access_lite_db', JSON.stringify(db));
  }, [db]);

  const addTable = (table: Table) => setDb(prev => ({ ...prev, tables: [...prev.tables, table] }));
  const updateTable = (updatedTable: Table) => setDb(prev => ({
    ...prev,
    tables: prev.tables.map(t => t.id === updatedTable.id ? updatedTable : t)
  }));
  const deleteTable = (id: string) => setDb(prev => ({ ...prev, tables: prev.tables.filter(t => t.id !== id) }));

  const addQuery = (query: Query) => setDb(prev => ({ ...prev, queries: [...prev.queries, query] }));
  const addForm = (form: Form) => setDb(prev => ({ ...prev, forms: [...prev.forms, form] }));
  const addMacro = (macro: Macro) => setDb(prev => ({ ...prev, macros: [...prev.macros, macro] }));
  const updateMacro = (updatedMacro: Macro) => setDb(prev => ({
    ...prev,
    macros: prev.macros.map(m => m.id === updatedMacro.id ? updatedMacro : m)
  }));
  const deleteMacro = (id: string) => setDb(prev => ({ ...prev, macros: prev.macros.filter(m => m.id !== id) }));

  const addRelationship = (rel: Relationship) => setDb(prev => ({ ...prev, relationships: [...prev.relationships, rel] }));
  const deleteRelationship = (id: string) => setDb(prev => ({ ...prev, relationships: prev.relationships.filter(r => r.id !== id) }));

  const createNewTable = () => {
    const id = 't' + Date.now();
    const newTable: Table = {
      id,
      name: 'Table' + (db.tables.length + 1),
      fields: [
        { id: 'f1', name: 'ID', type: 'Number', primaryKey: true },
        { id: 'f2', name: 'Field1', type: 'Text' }
      ],
      data: [],
      createdAt: new Date().toISOString()
    };
    addTable(newTable);
    setCurrentObject({ type: 'table', id });
  };

  const createNewQuery = () => {
    const id = 'q' + Date.now();
    const newQuery: Query = {
      id,
      name: 'Query' + (db.queries.length + 1),
      sql: 'SELECT * FROM Customers',
      createdAt: new Date().toISOString()
    };
    addQuery(newQuery);
    setCurrentObject({ type: 'query', id });
  };

  const createNewForm = () => {
    const id = 'f' + Date.now();
    const newForm: Form = {
      id,
      name: 'Form' + (db.forms.length + 1),
      tableId: db.tables[0]?.id || '',
      elements: [],
      createdAt: new Date().toISOString()
    };
    addForm(newForm);
    setCurrentObject({ type: 'form', id });
  };

  const createNewMacro = () => {
    const id = 'm' + Date.now();
    const newMacro: Macro = {
      id,
      name: 'Macro' + (db.macros.length + 1),
      actions: [],
      createdAt: new Date().toISOString()
    };
    addMacro(newMacro);
    setCurrentObject({ type: 'macro', id });
  };

  return (
    <DatabaseContext.Provider value={{
      db,
      addTable,
      updateTable,
      deleteTable,
      addQuery,
      addForm,
      addMacro,
      updateMacro,
      deleteMacro,
      addRelationship,
      deleteRelationship,
      createNewTable,
      createNewQuery,
      createNewForm,
      createNewMacro,
      currentObject,
      setCurrentObject,
      currentView,
      setCurrentView
    }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (!context) throw new Error('useDatabase must be used within DatabaseProvider');
  return context;
}
