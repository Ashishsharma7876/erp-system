// HR PAGE
const HRPage = () => {
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    salary: "",
  });
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data } = await api.get("/hr/employees");
    setEmployees(data);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/hr/employees", { ...form, salary: parseFloat(form.salary) });
      toast("Employee added!", "success");
      setShowForm(false);
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        department: "",
        position: "",
        salary: "",
      });
      load();
    } catch (err) {
      toast(err.response?.data?.detail || "Error", "error");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete?")) return;
    await api.delete(`/hr/employees/${id}`);
    toast("Deleted", "success");
    load();
  };

  const generatePayroll = async (id) => {
    try {
      await api.post(`/hr/payroll/${id}`);
      toast("Payroll generated!", "success");
    } catch (err) {
      toast("Error", "error");
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">👥 HR Management</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
        >
          ➕ Add Employee
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white p-6 rounded-2xl shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 fade-in"
        >
          <input
            placeholder="First Name"
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Last Name"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Position"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <input
            type="number"
            placeholder="Salary"
            value={form.salary}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            className="p-3 border-2 rounded-lg"
            required
          />
          <button className="bg-green-600 text-white p-3 rounded-lg">
            💾 Save
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Dept</th>
              <th className="p-3 text-left">Position</th>
              <th className="p-3 text-left">Salary</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e._id} className="border-t hover:bg-gray-50">
                <td className="p-3">
                  {e.first_name} {e.last_name}
                </td>
                <td className="p-3">{e.email}</td>
                <td className="p-3">{e.department}</td>
                <td className="p-3">{e.position}</td>
                <td className="p-3">Rs{e.salary}</td>
                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => generatePayroll(e._id)}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                  >
                    💵 Payroll
                  </button>
                  <button
                    onClick={() => remove(e._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {employees.length === 0 && (
          <p className="p-6 text-center text-gray-500">No employees yet</p>
        )}
      </div>
    </div>
  );
};

