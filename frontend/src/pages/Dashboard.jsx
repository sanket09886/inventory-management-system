import { Boxes, DollarSign, ShoppingCart, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import api, { errorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import { ErrorBanner } from "../components/Status";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/stats").then(({ data }) => setStats(data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const cards = [
    ["Products", stats?.total_products ?? "--", Boxes],
    ["Customers", stats?.total_customers ?? "--", Users],
    ["Orders", stats?.total_orders ?? "--", ShoppingCart],
    ["Inventory value", stats ? money.format(stats.inventory_value) : "--", DollarSign],
  ];

  return (
    <>
      <PageHeader eyebrow="Overview" title="Operations dashboard" />
      <ErrorBanner message={error} />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon]) => (
          <div className="panel p-5" key={label}>
            <div className="mb-5 inline-flex rounded-xl bg-teal/10 p-2.5 text-teal"><Icon size={20} /></div>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-black tracking-tight">{value}</p>
          </div>
        ))}
      </section>
      <section className="panel mt-6 p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold">Stock by product</h2>
          <p className="text-sm text-slate-500">Current available units across your catalogue.</p>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats?.inventory ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="stock_quantity" fill="#087f76" radius={[7, 7, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}

