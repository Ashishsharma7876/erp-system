// SALES PAGE
const SalesPage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    product_id: "",
    quantity: 1,
  });
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [o, p] = await Promise.all([
      api.get("/sales/orders"),
      api.get("/inventory/products"),
    ]);
    setOrders(o.data);
    setProducts(p.data);
  };

  const submit = async (e) => {
    e.preventDefault();
    const product = products.find((p) => p._id === form.product_id);
    if (!product) return toast("Select product", "error");

    try {
      await api.post("/sales/orders", {
        customer_name: form.customer_name,
        customer_email: form.customer_email,
        customer_phone: form.customer_phone,
        items: [
          {
            product_id: form.product_id,
            quantity: parseInt(form.quantity),
            price: product.price,
          },
        ],
      });
      toast("Order created!", "success");
      setShowForm(false);
      setForm({
        customer_name: "",
        customer_email: "",
        customer_phone: "",
        product_id: "",
        quantity: 1,
      });
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">🛒 Sales</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
        >
          ➕ Create Order
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white p-6 rounded-2xl shadow mb-6 grid grid-cols-2 gap-4 fade-in"
        >
          <input
            placeholder="Customer Name"
            value={form.customer_name}
            onChange={(e) =>
              setForm({ ...form, customer_name: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.customer_email}
            onChange={(e) =>
              setForm({ ...form, customer_email: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Phone"
            value={form.customer_phone}
            onChange={(e) =>
              setForm({ ...form, customer_phone: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <select
            value={form.product_id}
            onChange={(e) => setForm({ ...form, product_id: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} - Rs{p.price} (Stock: {p.quantity})
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
            min="1"
          />
          <button className="bg-green-600 text-white p-3 rounded-lg">
            💾 Create Order
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Customer</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Items</th>
              <th className="p-3 text-left">Total</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">{o.customer_name}</td>
                <td className="p-3">{o.customer_email}</td>
                <td className="p-3">{o.items?.length || 0} items</td>
                <td className="p-3 font-semibold">Rs{o.total_amount}</td>
                <td className="p-3">
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="p-6 text-center text-gray-500">No orders</p>
        )}
      </div>
    </div>
  );
};

