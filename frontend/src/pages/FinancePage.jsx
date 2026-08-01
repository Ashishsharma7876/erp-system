// FINANCE PAGE
const FinancePage = () => {
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "income",
    category: "sales",
    amount: "",
    description: "",
    payment_method: "cash",
  });
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data } = await api.get("/finance/transactions");
    setTransactions(data);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/finance/transactions", {
        ...form,
        amount: parseFloat(form.amount),
      });
      toast("Transaction added!", "success");
      setShowForm(false);
      setForm({
        type: "income",
        category: "sales",
        amount: "",
        description: "",
        payment_method: "cash",
      });
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  const totalIn = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const totalEx = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">💰 Finance</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
        >
          ➕ Add Transaction
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-500 text-white p-6 rounded-2xl">
          <p>Total Income</p>
          <p className="text-3xl font-bold">Rs{totalIn.toFixed(2)}</p>
        </div>
        <div className="bg-red-500 text-white p-6 rounded-2xl">
          <p>Total Expense</p>
          <p className="text-3xl font-bold">Rs{totalEx.toFixed(2)}</p>
        </div>
        <div className="bg-blue-500 text-white p-6 rounded-2xl">
          <p>Net Profit</p>
          <p className="text-3xl font-bold">Rs{(totalIn - totalEx).toFixed(2)}</p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white p-6 rounded-2xl shadow mb-6 grid grid-cols-2 gap-4 fade-in"
        >
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="p-3 border-2 rounded-lg"
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="p-3 border-2 rounded-lg"
          >
            <option>sales</option>
            <option>purchase</option>
            <option>salary</option>
            <option>utilities</option>
            <option>other</option>
          </select>
          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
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
              <th className="p-3 text-left">Type</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Amount</th>
              <th className="p-3 text-left">Description</th>
              <th className="p-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t._id} className="border-t hover:bg-gray-50">
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      t.type === "income"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {t.type}
                  </span>
                </td>
                <td className="p-3">{t.category}</td>
                <td className="p-3 font-semibold">Rs{t.amount}</td>
                <td className="p-3">{t.description}</td>
                <td className="p-3 text-sm text-gray-500">
                  {new Date(t.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {transactions.length === 0 && (
          <p className="p-6 text-center text-gray-500">No transactions</p>
        )}
      </div>
    </div>
  );
};

