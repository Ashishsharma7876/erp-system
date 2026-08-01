// SIDEBAR
const Sidebar = ({ current, onNavigate }) => {
  const { user, logout } = useAuth();

  const menu = [
    { key: "dashboard", label: "📊 Dashboard" },
    { key: "hr", label: "👥 HR" },
    { key: "finance", label: "💰 Finance" },
    { key: "inventory", label: "📦 Inventory" },
    { key: "sales", label: "🛒 Sales" },
    { key: "purchase", label: "🏢 Purchase" },
  ];
  if (user?.role === "admin") menu.push({ key: "admin", label: "⚙️ Admin" });

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white h-screen p-4 fixed left-0 top-0">
      <h1 className="text-2xl font-bold mb-6 text-center">🏢 ERP System</h1>
      <div className="mb-4 p-3 bg-gray-700 rounded-lg">
        <p className="text-xs text-gray-400">Welcome,</p>
        <p className="font-semibold text-sm">{user?.full_name}</p>
        <p className="text-xs text-indigo-300 capitalize">{user?.role}</p>
      </div>
      <nav className="space-y-2">
        {menu.map((item) => (
          <button
            key={item.key}
            onClick={() => onNavigate(item.key)}
            className={`w-full text-left px-4 py-3 rounded-lg transition ${
              current === item.key ? "bg-indigo-600" : "hover:bg-gray-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <button
        onClick={logout}
        className="absolute bottom-4 left-4 right-4 bg-red-600 hover:bg-red-700 p-3 rounded-lg font-semibold"
      >
        🚪 Logout
      </button>
    </div>
  );
};

