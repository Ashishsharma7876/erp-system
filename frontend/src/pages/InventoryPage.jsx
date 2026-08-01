// INVENTORY PAGE
const InventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    cost: "",
    quantity: "",
    reorder_level: 10,
  });
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data } = await api.get("/inventory/products");
    setProducts(data);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/inventory/products", {
        ...form,
        price: parseFloat(form.price),
        cost: parseFloat(form.cost),
        quantity: parseInt(form.quantity),
        reorder_level: parseInt(form.reorder_level),
      });
      toast("Product added!", "success");
      setShowForm(false);
      setForm({
        name: "",
        category: "",
        price: "",
        cost: "",
        quantity: "",
        reorder_level: 10,
      });
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete?")) return;
    await api.delete(`/inventory/products/${id}`);
    toast("Deleted", "success");
    load();
  };

  return (
    <div className="p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">📦 Inventory</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
        >
          ➕ Add Product
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white p-6 rounded-2xl shadow mb-6 grid grid-cols-2 gap-4 fade-in"
        >
          <input
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="number"
            placeholder="Cost"
            value={form.cost}
            onChange={(e) => setForm({ ...form, cost: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="number"
            placeholder="Reorder Level"
            value={form.reorder_level}
            onChange={(e) =>
              setForm({ ...form, reorder_level: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <button className="col-span-2 bg-green-600 text-white p-3 rounded-lg">
            💾 Save
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Price</th>
              <th className="p-3 text-left">Quantity</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">Rs{p.price}</td>
                <td className="p-3">{p.quantity}</td>
                <td className="p-3">
                  {p.low_stock ? (
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                      ⚠️ Low Stock
                    </span>
                  ) : (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                      ✅ In Stock
                    </span>
                  )}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => remove(p._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="p-6 text-center text-gray-500">No products</p>
        )}
      </div>
    </div>
  );
};

