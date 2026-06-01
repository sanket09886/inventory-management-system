import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import api, { errorMessage } from "../api/client";
import Button from "../components/Button";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorBanner } from "../components/Status";

const emptyForm = { name: "", sku: "", price: "", stock_quantity: "" };
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Products() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const load = () => api.get("/products").then(({ data }) => setProducts(data)).catch((err) => setError(errorMessage(err)));
  useEffect(() => { load(); }, []);

  const showForm = (product = null) => {
    setEditing(product);
    setForm(product ? { ...product } : emptyForm);
    setError("");
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    const payload = { ...form, price: Number(form.price), stock_quantity: Number(form.stock_quantity) };
    try {
      if (editing) await api.put(`/products/${editing.id}`, payload);
      else await api.post("/products", payload);
      setOpen(false);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await api.delete(`/products/${product.id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Products">
        <Button onClick={() => showForm()}><span className="flex items-center gap-2"><Plus size={17} /> Add product</span></Button>
      </PageHeader>
      <ErrorBanner message={!open ? error : ""} />
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="p-4">Product</th><th className="p-4">SKU</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="p-4 font-semibold">{product.name}</td><td className="p-4 text-slate-500">{product.sku}</td>
                  <td className="p-4">{money.format(product.price)}</td><td className="p-4">{product.stock_quantity}</td>
                  <td className="p-4"><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => showForm(product)}><Pencil size={15} /></Button><Button variant="danger" onClick={() => remove(product)}><Trash2 size={15} /></Button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!products.length && <EmptyState>No products yet. Add the first item to your catalogue.</EmptyState>}
      </div>
      {open && (
        <Modal title={editing ? "Edit product" : "Add product"} onClose={() => setOpen(false)}>
          <ErrorBanner message={error} />
          <form className="space-y-4" onSubmit={save}>
            <label><span className="label">Name</span><input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label><span className="label">SKU</span><input className="field" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></label>
            <label><span className="label">Price</span><input className="field" min="0.01" required step="0.01" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            <label><span className="label">Stock quantity</span><input className="field" min="0" required type="number" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} /></label>
            <Button className="w-full" type="submit">{editing ? "Save changes" : "Create product"}</Button>
          </form>
        </Modal>
      )}
    </>
  );
}

