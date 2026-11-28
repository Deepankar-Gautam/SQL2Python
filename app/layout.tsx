import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'SQL to Python', description: 'Convert SQL queries to pandas code with Gemini.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
