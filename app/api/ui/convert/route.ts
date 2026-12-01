import { error, generate, getSession, id, json, allowRateLimit, putSession } from '@/lib/server';
import { validateSql } from '@/lib/sqlValidator';

export async function POST(req:Request){
  const ip=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'local';
  const rate=allowRateLimit(`ui:${ip}`); if(!rate.ok)return json({error:{code:'rate_limited',message:'Too many requests. Try again later.'}},429,{'Retry-After':String(rate.retry)});
  let body:any; try{body=await req.json();}catch{return error('malformed_json','Body must be valid JSON',400)}
  if(typeof body?.sql!=='string'||!body.sql.trim()||body.sql.length>4000)return error('validation_error','sql must be a non-empty string of at most 4000 characters',422);
  const checked=validateSql(body.sql); if(!checked.ok)return json({error:checked.error},422);
  const prior=body.session_id?await getSession(body.session_id):undefined; if(body.session_id&&!prior)return error('session_not_found','The requested session does not exist.',404);
  try{const out=await generate(body.sql,body.schema,prior?.code||body.previous_code||'',checked.statementTypes);const session_id=prior?.id||id();await putSession({id:session_id,owner:'ui',statements:[...(prior?.statements||[]),...checked.statements],code:out.python_code,tables:{...(prior?.tables||{}),...checked.tables},updated_at:new Date().toISOString()});return json({id:id(),session_id,python_code:out.python_code,explanation:out.explanation,errors:out.errors,statement_types:out.statement_types,model:out.model,created_at:new Date().toISOString()},201)}catch{ return error('gemini_failure','Gemini could not produce valid pandas code. Check the key, quota, or model availability.',502); }
}
