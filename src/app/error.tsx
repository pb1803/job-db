'use client';
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
 return <section role="alert" className="mx-auto mt-12 max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
 <h1 className="text-xl font-bold">Unable to load this page</h1><p className="my-4 text-slate-600">Check your connection and try again.</p>
 <button onClick={reset} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">Try again</button>
 </section>;
}
