import { useEffect, useState } from "react";

const emptyForm = { name: "", plan: "Monthly", trainer: "", imageUrl: "", active: true };
const plans = ["Monthly", "Quarterly", "Yearly", "Student"];

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  async function loadItems() {
    const res = await fetch("/api/items");
    setItems(await res.json());
  }

  useEffect(() => { loadItems(); }, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function saveItem(event) {
    event.preventDefault();
    await fetch(editingId ? `/api/items/${editingId}` : "/api/items", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setForm(emptyForm);
    setEditingId(null);
    loadItems();
  }

  function editItem(item) {
    setForm({ name: item.name, plan: item.plan, trainer: item.trainer, imageUrl: item.imageUrl, active: item.active });
    setEditingId(item._id);
  }

  async function deleteItem(id) {
    await fetch(`/api/items/${id}`, { method: "DELETE" });
    loadItems();
  }

  return (
    <main className="app">
      <header>
        <h1>Gym Members</h1>
        <p>Membership records with profile images.</p>
      </header>
      <section className="workspace">
        <form onSubmit={saveItem}>
          <input name="name" value={form.name} onChange={updateField} placeholder="Member name" required />
          <select name="plan" value={form.plan} onChange={updateField}>{plans.map((plan) => <option key={plan}>{plan}</option>)}</select>
          <input name="trainer" value={form.trainer} onChange={updateField} placeholder="Trainer name" required />
          <input name="imageUrl" value={form.imageUrl} onChange={updateField} placeholder="Image link" type="url" required />
          <label><input name="active" type="checkbox" checked={form.active} onChange={updateField} /> Active member</label>
          <button>{editingId ? "Update Member" : "Add Member"}</button>
        </form>
        <div className="cards">
          {items.map((item) => (
            <article key={item._id}>
              <img src={item.imageUrl} alt={item.name} />
              <h2>{item.name}</h2>
              <p>{item.plan} plan</p>
              <p>Trainer: {item.trainer}</p>
              <strong>{item.active ? "Active" : "Paused"}</strong>
              <div>
                <button onClick={() => editItem(item)}>Edit</button>
                <button className="danger" onClick={() => deleteItem(item._id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
