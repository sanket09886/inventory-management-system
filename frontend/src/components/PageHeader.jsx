export default function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-teal">{eyebrow}</p>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
      </div>
      {children}
    </header>
  );
}

