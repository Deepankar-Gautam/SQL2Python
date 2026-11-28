'use client';

import { useEffect, useState } from 'react';

const examples = [
  { name: 'GROUP BY', sql: 'SELECT name, AVG(marks) AS avg_marks\nFROM students\nGROUP BY name', schema: 'students(id, name, marks)' },
  { name: 'JOIN', sql: 'SELECT s.name, c.title\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses c ON c.id = e.course_id', schema: 'students(id, name)\nenrollments(student_id, course_id)\ncourses(id, title)' },
  { name: 'WHERE + ORDER BY + LIMIT', sql: 'SELECT name, marks\nFROM students\nWHERE marks > 60\nORDER BY marks DESC\nLIMIT 5', schema: 'students(id, name, marks)' },
  { name: 'Subquery', sql: 'SELECT name\nFROM students\nWHERE marks > (SELECT AVG(marks) FROM students)', schema: 'students(id, name, marks)' },
];

export default function Home() {
  const [sql, setSql] = useState('');
  const [schema, setSchema] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);
  const [healthy, setHealthy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { fetch('/api/v1/health').then((r) => setHealthy(r.ok)).catch(() => setHealthy(false)); }, []);

  async function convert() {
    if (!sql.trim() || loading) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const response = await fetch('/api/v1/convert', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': 'demo-ui-key' }, body: JSON.stringify({ sql: sql.trim(), schema: schema.trim() || undefined }) });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 422) setError({ title: 'Check your SQL', message: data.error?.message || 'That does not look like a supported SQL query.' });
        else if (response.status === 502) setError({ title: 'Gemini could not finish', message: 'This is usually temporary. Try again in a few seconds.' });
        else setError({ title: 'Something went wrong', message: data.error?.message || 'Try again and check the API status above.' });
        return;
      }
      setResult(data);
    } catch { setError({ title: "Can't reach the server", message: 'Check your connection and try again.' }); }
    finally { setLoading(false); }
  }

  function clear() { setSql(''); setSchema(''); setResult(null); setError(null); }

  return <>
    <header><div className="wrap header-inner"><div className="brand"><span className="mark" aria-hidden="true"><i /><i /></span>SQL to Python</div><nav><span className="status"><span className={`dot ${healthy ? 'ok' : 'down'}`} />{healthy ? 'API online' : 'API offline'}</span><a href="/docs">API docs</a></nav></div></header>
    <main className="wrap">
      <section className="intro"><h1>Turn a SQL query into pandas code</h1><p>Paste a query, add your table schema if you have one, and get runnable Python with a plain-language mapping of each clause.</p></section>
      <div className="examples"><span>Try an example:</span>{examples.map((example) => <button key={example.name} className="chip" onClick={() => { setSql(example.sql); setSchema(example.schema); }}>{example.name}</button>)}</div>
      <div className="bench">
        <section className="pane sql-pane"><div className="pane-heading"><strong>SQL query</strong><small className={sql.length > 4000 ? 'over' : ''}>{sql.length} / 4000</small></div><textarea id="sql" value={sql} maxLength={4000} spellCheck={false} placeholder="SELECT name, AVG(marks) FROM students GROUP BY name" onChange={(e) => setSql(e.target.value)} onKeyDown={(e) => { if (e.ctrlKey && e.key === 'Enter') convert(); }} /><details><summary>Table schema (optional)</summary><textarea value={schema} maxLength={2000} spellCheck={false} placeholder="students(id, name, marks)" onChange={(e) => setSchema(e.target.value)} /></details><div className="pane-footer"><span>Ctrl + Enter to convert</span><button className="ghost" onClick={clear}>Clear</button></div></section>
        <div className="seam"><button className="go" disabled={!sql.trim() || loading} onClick={convert}>{loading && <span className="spin" />} {loading ? 'Converting' : 'Convert'}</button></div>
        <section className="pane py-pane"><div className="pane-heading"><strong>Python (pandas)</strong><button className="ghost" disabled={!result} onClick={async () => { await navigator.clipboard.writeText(result.python_code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? 'Copied' : 'Copy'}</button></div><div className="output">{loading ? <div className="skeleton"><span /><span /><span /><span /><span /></div> : error ? <div className="error-box"><b>{error.title}</b><span>{error.message}</span><button className="ghost" onClick={convert}>Try again</button></div> : result ? <pre><code>{result.python_code}</code></pre> : <div className="empty"><b>Your Python code appears here.</b><span>Pick an example above or paste your own query, then choose Convert.</span></div>}</div>{result && <div className="meta">Generated by {result.model || 'Gemini'}</div>}</section>
      </div>
      {result?.explanation?.length > 0 && <section className="mapping"><h2>How it maps</h2><ul>{result.explanation.map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></section>}
    </main>
    <footer><div className="wrap"><span>Powered by Gemini. Review generated code before you run it on real data.</span><a href="/docs">API docs</a></div></footer>
  </>;
}
