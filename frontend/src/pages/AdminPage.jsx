// ADMIN PAGE
const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const toast = useToast();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data } = await api.get("/admin/users");
    setUsers(data);
  };

  const updateRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role });
      toast("Role updated", "success");
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  const toggleStatus = async (id, status) => {
    try {
      await api.put(`/admin/users/${id}/status`, { is_active: !status });
      toast("Status updated", "success");
      load();
    } catch (err) {
      toast("Error", "error");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete user?")) return;
    await api.delete(`/admin/users/${id}`);
    toast("Deleted", "success");
    load();
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">
        ⚙️ Admin Panel - User Management
      </h1>
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Role</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">{u.full_name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select
                    value={u.role}
                    onChange={(e) => updateRole(u._id, e.target.value)}
                    className="border rounded p-1"
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="employee">Employee</option>
                  </select>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => toggleStatus(u._id, u.is_active)}
                    className={`px-3 py-1 rounded text-xs ${
                      u.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {u.is_active ? "✅ Active" : "❌ Disabled"}
                  </button>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => remove(u._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

