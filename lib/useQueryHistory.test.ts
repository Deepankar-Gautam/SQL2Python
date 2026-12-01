import { describe, expect, it } from 'vitest';
import { addHistory, clearHistory, deleteHistory, parseHistory, type QueryHistoryEntry } from './useQueryHistory';
const item=(id:string,sql='SELECT 1'):QueryHistoryEntry=>({id,sql,timestamp:new Date().toISOString(),status:'success'});
describe('query history helpers',()=>{
  it('adds newest first and deduplicates consecutive same results',()=>{let x=addHistory([],item('1'));x=addHistory(x,item('2','SELECT 2'));expect(x).toHaveLength(2);x=addHistory(x,item('3', 'SELECT 2'));expect(x).toHaveLength(2);expect(x[0].id).toBe('3');});
  it('caps history at 50',()=>{let x=[] as ReturnType<typeof item>[];for(let i=0;i<55;i++)x=addHistory(x,item(String(i),`SELECT ${i}`));expect(x).toHaveLength(50);});
  it('deletes and clears',()=>{const x=[item('1'),item('2')];expect(deleteHistory(x,'1')).toHaveLength(1);expect(clearHistory()).toEqual([]);});
  it('handles corrupt storage',()=>{expect(parseHistory('{bad json')).toEqual([]);expect(parseHistory('{"not":"an array"}')).toEqual([]);});
});
