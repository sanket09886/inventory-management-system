import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import api, { errorMessage } from "../api/client";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorBanner } from "../components/Status";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState([{ product_id: "", quantity: 1 }]);
  const [error, setError] = useState("");
  const load = () => Promise.all([api.get("/orders"), api.get("/customers"), api.get("/products")]).then(([o, c, p]) => { setOrders(o.data); setCustomers(c.data); setProducts(p.data); }).catch((err) => setError(errorMessage(err)));
  useEffect(() => { load(); }, []);

  const selected = (id) => products.find((product) => product.id === Number(id));
  const invalidStock = lines.some((line) => line.product_id && selected(line.product_id)?.stock_quantity < Number(line.quantity));
  const total = useMemo(() => lines.reduce((sum, line) => sum + (selected(line.product_id)?.price ?? 0) * Number(line.quantity || 0), 0), [lines, products]);
  const updateLine = (index, field, value) => setLines(lines.map((line, i) => i === index ? { ...line, [field]: value } : line));

  const submit = async (event) => {
    event.preventDefault(); setError("");
    try {
      await api.post("/orders", { customer_id: Number(customerId), items: lines.map((line) => ({ product_id: Number(line.product_id), quantity: Number(line.quantity) })) });
      setCustomerId(""); setLines([{ product_id: "", quantity: 1 }]); load();
    } catch (err) { setError(errorMessage(err)); }
  };

  return (
    <>
      <PageHeader eyebrow="Fulfilment" title="Orders" />
      <ErrorBanner message={error} />
      <section className="grid gap-6 xl:grid-cols-[1fr_1.25fr]">
        <form className="panel self-start p-5 sm:p-6" onSubmit={submit}>
          <h2 className="mb-5 text-lg font-bold">Create order</h2>
          <label><span className="label">Customer</span><select className="field" required value={customerId} onChange={(e) => setCustomerId(e.target.value)}><option value="">Select a customer</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
          <div className="mt-5 space-y-3">
            {lines.map((line, index) => {
              const product = selected(line.product_id);
              const insufficient = product && product.stock_quantity < Number(line.quantity);
              return <div className="rounded-xl border border-slate-200 p-3" key={index}>
                <div className="grid gap-3 sm:grid-cols-[1fr_90px_40px]">
                  <select className="field" required value={line.product_id} onChange={(e) => updateLine(index, "product_id", e.target.value)}><option value="">Select product</option>{products.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.sku})</option>)}</select>
                  <input className="field" min="1" required type="number" value={line.quantity} onChange={(e) => updateLine(index, "quantity", e.target.value)} />
                  <Button disabled={lines.length === 1} type="button" variant="secondary" onClick={() => setLines(lines.filter((_, i) => i !== index))}><Minus size={15} /></Button>
                </div>
                {product && <p className={`mt-2 text-xs ${insufficient ? "text-red-600" : "text-slate-500"}`}>{product.stock_quantity} units available{insufficient ? " - insufficient stock" : ""}</p>}
              </div>;
            })}
          </div>
          <Button className="mt-3" type="button" variant="secondary" onClick={() => setLines([...lines, { product_id: "", quantity: 1 }])}><span className="flex items-center gap-2"><Plus size={15} /> Add item</span></Button>
          <div className="my-5 flex items-center justify-between border-y border-slate-100 py-4"><span className="font-semibold">Order total</span><strong className="text-xl">{money.format(total)}</strong></div>
          <Button className="w-full" disabled={invalidStock || !customers.length || !products.length} type="submit">Create order</Button>
        </form>
        <div className="panel overflow-hidden">
          <div className="border-b border-slate-100 p-5"><h2 className="text-lg font-bold">Recent orders</h2></div>
          <div className="divide-y divide-slate-100">
            {orders.map((order) => <article className="p-5" key={order.id}><div className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="rounded-xl bg-teal/10 p-2 text-teal"><ShoppingBag size={18} /></span><div><p className="font-bold">Order #{order.id}</p><p className="text-xs text-slate-500">{order.customer.name} · {new Date(order.created_at).toLocaleDateString()}</p></div></div><p className="font-black">{money.format(order.total_amount)}</p></div><p className="mt-3 text-xs text-slate-500">{order.items.map((item) => `${item.product.name} x ${item.quantity}`).join(", ")}</p></article>)}
          </div>
          {!orders.length && <EmptyState>No orders have been placed yet.</EmptyState>}
        </div>
      </section>
    </>
  );
}

