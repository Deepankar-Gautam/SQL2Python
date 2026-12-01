import { useCallback, useEffect, useState } from 'react';

export type HistoryStatus = 'success' | 'syntax_error' | 'api_error';
export type QueryHistoryEntry = { id:string; sql:string; schema?:string; timestamp:string; status:HistoryStatus; statement_types?:string[]; error?:string; session_id?:string };
export const HISTORY_KEY = 'sql-to-python:query-history';
export function parseHistory(raw:string|null):QueryHistoryEntry[]{ if(!raw)return []; try{const value=JSON.parse(raw);return Array.isArray(value)?value.filter((x)=>x&&typeof x.id==='string'&&typeof x.sql==='string').slice(0,50):[];}catch{return [];} }
export function readHistory(storage:Storage=window.sessionStorage){try{return parseHistory(storage.getItem(HISTORY_KEY));}catch{return [];}}
export function writeHistory(items:QueryHistoryEntry[],storage:Storage=window.sessionStorage){try{storage.setItem(HISTORY_KEY,JSON.stringify(items.slice(0,50)));}catch{}}
export function addHistory(items:QueryHistoryEntry[],entry:QueryHistoryEntry){const duplicate=items[0]&&items[0].sql===entry.sql&&items[0].status===entry.status;const rest=duplicate?items.slice(1):items.filter((x)=>x.id!==entry.id);return [entry,...rest].slice(0,50);}
export function deleteHistory(items:QueryHistoryEntry[],id:string){return items.filter((x)=>x.id!==id);}
export function clearHistory(){return [];}
export function useQueryHistory(){const [items,setItems]=useState<QueryHistoryEntry[]>([]);useEffect(()=>setItems(readHistory()),[]);const update=useCallback((next:QueryHistoryEntry[])=>{setItems(next);writeHistory(next)},[]);return {items,add:(entry:QueryHistoryEntry)=>update(addHistory(items,entry)),remove:(id:string)=>update(deleteHistory(items,id)),clear:()=>update([]),reload:()=>setItems(readHistory())};}
