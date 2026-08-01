// REGISTER PAGE
const RegisterPage = ({ onNavigate }) => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    full_name: "",
    role: "employee",
  });
  const { register } = useAuth();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      toast("Registered! Please login", "success");
      onNavigate("login");
    } catch (err) {
      toast(err.response?.data?.detail || "Error", "error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md fade-in">
        <h1 className="text-3xl font-bold text-center mb-6">📝 Register</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            placeholder="Full Name"
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full p-3 border-2 rounded-lg"
            required
          />
          <input
            placeholder="Username"
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="w-full p-3 border-2 rounded-lg"
            required
          />
          <input
            type="email"
            placeholder="Email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full p-3 border-2 rounded-lg"
            required
          />
          <input
            type="password"
            placeholder="Password (min 6)"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full p-3 border-2 rounded-lg"
            required
          />
          <select
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full p-3 border-2 rounded-lg"
          >
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
          <button className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold">
            Register
          </button>
        </form>
        <p className="mt-4 text-center">
          Have account?{" "}
          <button
            onClick={() => onNavigate("login")}
            className="text-indigo-600 font-semibold"
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
};

