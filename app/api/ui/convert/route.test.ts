import { describe, expect, it } from 'vitest';
import { POST } from './route';

describe('UI conversion route validation',()=>{
  it('returns 422 without invoking Gemini for invalid clause order',async()=>{
    const response=await POST(new Request('http://localhost/api/ui/convert',{method:'POST',body:JSON.stringify({sql:'SELECT name FROM students ORDER BY name GROUP BY name'}),headers:{'content-type':'application/json'}}));
    expect(response.status).toBe(422);
    const body=await response.json();
    expect(body.error.code).toBe('sql_syntax_error');
    expect(body.error.line).toBe(1);
  });
});
