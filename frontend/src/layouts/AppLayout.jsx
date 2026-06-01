import { Boxes, LayoutDashboard, Menu, PackagePlus, ShoppingCart, Users, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: PackagePlus },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/orders", label: "Orders", icon: ShoppingCart },
];

function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-ink px-4 py-5 text-white">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="rounded-xl bg-teal p-2"><Boxes size={22} /></div>
        <div>
          <p className="font-black tracking-tight">StockPilot</p>
          <p className="text-xs text-slate-400">Inventory control</p>
        </div>
      </div>
      <nav className="space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            end={to === "/"}
            onClick={onNavigate}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                isActive ? "bg-teal text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <p className="mt-auto px-2 text-xs text-slate-500">Operations workspace</p>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:block"><Sidebar /></aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-64">
            <button className="absolute right-3 top-3 z-10 text-white" onClick={() => setOpen(false)}>
              <X size={20} />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
      <main className="min-w-0">
        <div className="border-b border-black/5 bg-white px-4 py-3 lg:hidden">
          <button className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setOpen(true)}>
            <Menu size={20} />
          </button>
        </div>
        <div className="mx-auto max-w-7xl p-4 sm:p-7 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

