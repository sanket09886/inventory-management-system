export function ErrorBanner({ message }) {
  if (!message) return null;
  return <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>;
}

export function EmptyState({ children }) {
  return <div className="py-10 text-center text-sm text-slate-500">{children}</div>;
}

