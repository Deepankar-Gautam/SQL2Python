import { deliver, error, generate, id, json, owner, putConversion } from '@/lib/server';

export async function POST(req: Request) {
  const auth = await owner(req);
  if (auth.error) return auth.error;
  let body: any;
  try { body = await req.json(); } catch { return error('malformed_json', 'Body must be valid JSON', 400); }
  if (typeof body?.sql !== 'string' || !body.sql.trim() || body.sql.length > 4000) return error('validation_error', 'sql must be a non-empty string of at most 4000 characters', 422);
  if ((body.schema !== undefined && typeof body.schema !== 'string') || (typeof body.schema === 'string' && body.schema.length > 2000)) return error('validation_error', 'schema must be at most 2000 characters', 422);
  if (!/^\s*(select|with)\b/i.test(body.sql)) return error('validation_error', 'Only SELECT-style SQL is supported', 422);
  try {
    const out = await generate(body.sql, body.schema);
    const conversion = { id: id(), owner: auth.hash!, sql: body.sql, schema: body.schema, python_code: out.python_code, explanation: out.explanation, model: out.model, created_at: new Date().toISOString() };
    await putConversion(conversion);
    void deliver(conversion);
    return json({ id: conversion.id, python_code: conversion.python_code, explanation: conversion.explanation, model: conversion.model, created_at: conversion.created_at }, 201);
  } catch (err) {
    console.error('Conversion failed:', err instanceof Error ? err.message : 'unknown error');
    return error('gemini_failure', 'Gemini could not produce valid pandas code. Check the API key and retry.', 502);
  }
}
