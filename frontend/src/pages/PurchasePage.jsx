// PURCHASE PAGE
const PurchasePage = () => {
  const [vendors, setVendors] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState("vendors");
  const [showForm, setShowForm] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    company_name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
  });
  const [poForm, setPoForm] = useState({
    vendor_id: "",
    product_id: "",
    quantity: 1,
    price: "",
  });
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [v, o, p] = await Promise.all([
      api.get("/purchase/vendors"),
      api.get("/purchase/orders"),
      api.get("/inventory/products"),
    ]);
    setVendors(v.data);
    setOrders(o.data);
    setProducts(p.data);
  };

  const addVendor = async (e) => {
    e.preventDefault();
    try {
      await api.post("/purchase/vendors", vendorForm);
      toast("Vendor added!", "success");
      setShowForm(false);
      setVendorForm({
        company_name: "",
        contact_person: "",
        email: "",
        phone: "",
        address: "",
      });
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  const addPO = async (e) => {
    e.preventDefault();
    try {
      await api.post("/purchase/orders", {
        vendor_id: poForm.vendor_id,
        items: [
          {
            product_id: poForm.product_id,
            quantity: parseInt(poForm.quantity),
            price: parseFloat(poForm.price),
          },
        ],
      });
      toast("Purchase order created!", "success");
      setShowForm(false);
      setPoForm({ vendor_id: "", product_id: "", quantity: 1, price: "" });
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">🏢 Purchase</h1>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => {
            setTab("vendors");
            setShowForm(false);
          }}
          className={`px-4 py-2 rounded-lg ${
            tab === "vendors" ? "bg-indigo-600 text-white" : "bg-white"
          }`}
        >
          Vendors
        </button>
        <button
          onClick={() => {
            setTab("orders");
            setShowForm(false);
          }}
          className={`px-4 py-2 rounded-lg ${
            tab === "orders" ? "bg-indigo-600 text-white" : "bg-white"
          }`}
        >
          Purchase Orders
        </button>
        <button
          onClick={() => setShowForm(!showForm)}
          className="ml-auto bg-green-600 text-white px-4 py-2 rounded-lg"
        >
          ➕ Add {tab === "vendors" ? "Vendor" : "PO"}
        </button>
      </div>

      {showForm && tab === "vendors" && (
        <form
          onSubmit={addVendor}
          className="bg-white p-6 rounded-2xl shadow mb-6 grid grid-cols-2 gap-4 fade-in"
        >
          <input
            placeholder="Company Name"
            value={vendorForm.company_name}
            onChange={(e) =>
              setVendorForm({ ...vendorForm, company_name: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Contact Person"
            value={vendorForm.contact_person}
            onChange={(e) =>
              setVendorForm({ ...vendorForm, contact_person: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={vendorForm.email}
            onChange={(e) =>
              setVendorForm({ ...vendorForm, email: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Phone"
            value={vendorForm.phone}
            onChange={(e) =>
              setVendorForm({ ...vendorForm, phone: e.target.value })
            }
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Address"
            value={vendorForm.address}
            onChange={(e) =>
              setVendorForm({ ...vendorForm, address: e.target.value })
            }
            className="col-span-2 p-3 border-2 rounded-lg"
            required
          />
          <button className="col-span-2 bg-green-600 text-white p-3 rounded-lg">
            💾 Save Vendor
          </button>
        </form>
      )}

      {showForm && tab === "orders" && (
        <form
          onSubmit={addPO}
          className="bg-white p-6 rounded-2xl shadow mb-6 grid grid-cols-2 gap-4 fade-in"
        >
          <select
            value={poForm.vendor_id}
            onChange={(e) => setPoForm({ ...poForm, vendor_id: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          >
            <option value="">Select Vendor</option>
            {vendors.map((v) => (
              <option key={v._id} value={v._id}>
                {v.company_name}
              </option>
            ))}
          </select>
          <select
            value={poForm.product_id}
            onChange={(e) => setPoForm({ ...poForm, product_id: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Quantity"
            value={poForm.quantity}
            onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="number"
            placeholder="Price per unit"
            value={poForm.price}
            onChange={(e) => setPoForm({ ...poForm, price: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <button className="col-span-2 bg-green-600 text-white p-3 rounded-lg">
            💾 Create PO
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        {tab === "vendors" ? (
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Company</th>
                <th className="p-3 text-left">Contact</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Phone</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((v) => (
                <tr key={v._id} className="border-t hover:bg-gray-50">
                  <td className="p-3 font-medium">{v.company_name}</td>
                  <td className="p-3">{v.contact_person}</td>
                  <td className="p-3">{v.email}</td>
                  <td className="p-3">{v.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Items</th>
                <th className="p-3 text-left">Total</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{o.items?.length || 0} items</td>
                  <td className="p-3 font-semibold">Rs{o.total_amount}</td>
                  <td className="p-3">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-gray-500">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

