import { deliver, error, generate, getSession, id, json, owner, putConversion, putSession, allowRateLimit } from '@/lib/server';
import { validateSql } from '@/lib/sqlValidator';

export async function POST(req: Request) {
  const auth = await owner(req); if (auth.error) return auth.error;
  const rate = allowRateLimit(`key:${auth.hash}`); if (!rate.ok) return json({error:{code:'rate_limited',message:'Too many requests. Try again later.'}},429,{'Retry-After':String(rate.retry)});
  let body: any; try { body = await req.json(); } catch { return error('malformed_json','Body must be valid JSON',400); }
  if (typeof body?.sql !== 'string' || !body.sql.trim() || body.sql.length > 4000) return error('validation_error','sql must be a non-empty string of at most 4000 characters',422);
  if ((body.schema !== undefined && typeof body.schema !== 'string') || (typeof body.schema === 'string' && body.schema.length > 2000)) return error('validation_error','schema must be at most 2000 characters',422);
  const checked = validateSql(body.sql); if (!checked.ok) return json({error:checked.error},422);
  let session = body.session_id ? await getSession(body.session_id) : undefined;
  if (body.session_id && !session) return error('session_not_found','The requested session does not exist.',404);
  const previous = session?.code || body.previous_code || '';
  try {
    const out = await generate(body.sql, body.schema, previous, checked.statementTypes);
    const sessionId = session?.id || id();
    session = { id:sessionId, owner:auth.hash!, statements:[...(session?.statements||[]),...checked.statements], code:out.python_code, tables:{...(session?.tables||{}),...checked.tables}, updated_at:new Date().toISOString() };
    await putSession(session);
    const conversion = {id:id(),owner:auth.hash!,sql:body.sql,schema:body.schema,python_code:out.python_code,explanation:out.explanation,model:out.model,created_at:new Date().toISOString()};
    await putConversion(conversion); void deliver(conversion);
    return json({id:conversion.id,session_id:session.id,python_code:out.python_code,explanation:out.explanation,errors:out.errors,statement_types:out.statement_types,model:out.model,created_at:conversion.created_at},201);
  } catch (err) { console.error('Conversion failed:',err instanceof Error?err.message:'unknown error'); return error('gemini_failure','Gemini could not produce valid pandas code. Check the key, quota, or model availability.',502); }
}
