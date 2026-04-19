/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FieldType = 'Text' | 'Number' | 'Date/Time' | 'Currency' | 'Yes/No' | 'Memo' | 'Attachment';

export interface Field {
  id: string;
  name: string;
  type: FieldType;
  primaryKey?: boolean;
}

export interface Table {
  id: string;
  name: string;
  fields: Field[];
  data: any[];
  createdAt: string;
}

export interface Query {
  id: string;
  name: string;
  sql: string;
  createdAt: string;
}

export interface FormElement {
  id: string;
  type: 'label' | 'input' | 'button';
  label: string;
  fieldSource?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Form {
  id: string;
  name: string;
  tableId: string;
  elements: FormElement[];
  createdAt: string;
}

export interface MacroAction {
  id: string;
  action: 'OpenTable' | 'OpenForm' | 'MessageBox' | 'RunSQL' | 'CloseWindow' | 'PrintObject' | 'Beep' | 'GoToRecord';
  params: Record<string, any>;
}

export interface Macro {
  id: string;
  name: string;
  actions: MacroAction[];
  createdAt: string;
}

export interface Relationship {
  id: string;
  fromTableId: string;
  fromFieldId: string;
  toTableId: string;
  toFieldId: string;
  type: 'one-to-one' | 'one-to-many';
}

export interface DatabaseState {
  tables: Table[];
  queries: Query[];
  forms: Form[];
  macros: Macro[];
  relationships: Relationship[];
  reports: any[];
}
