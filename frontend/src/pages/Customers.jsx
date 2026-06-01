import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import api, { errorMessage } from "../api/client";
import Button from "../components/Button";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorBanner } from "../components/Status";

const emptyForm = { name: "", email: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const load = () => api.get("/customers").then(({ data }) => setCustomers(data)).catch((err) => setError(errorMessage(err)));
  useEffect(() => { load(); }, []);

  const showForm = (customer = null) => {
    setEditing(customer); setForm(customer ? { ...customer } : emptyForm); setError(""); setOpen(true);
  };
  const save = async (event) => {
    event.preventDefault();
    try {
      if (editing) await api.put(`/customers/${editing.id}`, form); else await api.post("/customers", form);
      setOpen(false); load();
    } catch (err) { setError(errorMessage(err)); }
  };
  const remove = async (customer) => {
    if (!window.confirm(`Delete ${customer.name}?`)) return;
    try { await api.delete(`/customers/${customer.id}`); load(); } catch (err) { setError(errorMessage(err)); }
  };

  return (
    <>
      <PageHeader eyebrow="Relationships" title="Customers"><Button onClick={() => showForm()}><span className="flex items-center gap-2"><Plus size={17} /> Add customer</span></Button></PageHeader>
      <ErrorBanner message={!open ? error : ""} />
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="p-4">Customer</th><th className="p-4">Email</th><th className="p-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((customer) => <tr key={customer.id}><td className="p-4 font-semibold">{customer.name}</td><td className="p-4 text-slate-500">{customer.email}</td><td className="p-4"><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => showForm(customer)}><Pencil size={15} /></Button><Button variant="danger" onClick={() => remove(customer)}><Trash2 size={15} /></Button></div></td></tr>)}
            </tbody>
          </table>
        </div>
        {!customers.length && <EmptyState>No customers yet. Add a customer before creating an order.</EmptyState>}
      </div>
      {open && <Modal title={editing ? "Edit customer" : "Add customer"} onClose={() => setOpen(false)}><ErrorBanner message={error} /><form className="space-y-4" onSubmit={save}><label><span className="label">Name</span><input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label><span className="label">Email</span><input className="field" required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><Button className="w-full" type="submit">{editing ? "Save changes" : "Create customer"}</Button></form></Modal>}
    </>
  );
}

