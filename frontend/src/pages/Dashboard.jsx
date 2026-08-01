// DASHBOARD
const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const s = await api.get("/dashboard/stats");
      setStats(s.data);

      // Sales Chart
      const sc = await api.get("/dashboard/sales-chart");
      const ctx1 = document.getElementById("salesChart");
      if (ctx1) {
        if (window.salesChartInstance) window.salesChartInstance.destroy();
        window.salesChartInstance = new Chart(ctx1, {
          type: "bar",
          data: {
            labels: sc.data.labels,
            datasets: [
              {
                label: "Orders",
                data: sc.data.data,
                backgroundColor: "#6366f1",
              },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false },
        });
      }

      // Revenue Chart
      const rc = await api.get("/dashboard/revenue-chart");
      const ctx2 = document.getElementById("revenueChart");
      if (ctx2) {
        if (window.revenueChartInstance) window.revenueChartInstance.destroy();
        window.revenueChartInstance = new Chart(ctx2, {
          type: "line",
          data: {
            labels: rc.data.labels,
            datasets: [
              {
                label: "Income",
                data: rc.data.income,
                borderColor: "#10b981",
                backgroundColor: "#10b98133",
                tension: 0.3,
              },
              {
                label: "Expense",
                data: rc.data.expense,
                borderColor: "#ef4444",
                backgroundColor: "#ef444433",
                tension: 0.3,
              },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false },
        });
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const cards = [
    {
      label: "Employees",
      value: stats.total_employees || 0,
      icon: "👥",
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "Products",
      value: stats.total_products || 0,
      icon: "📦",
      color: "from-green-500 to-green-600",
    },
    {
      label: "Orders",
      value: stats.total_orders || 0,
      icon: "🛒",
      color: "from-purple-500 to-purple-600",
    },
    {
      label: "Net Profit",
      value: `Rs${stats.net_profit || 0}`,
      icon: "💰",
      color: "from-yellow-500 to-yellow-600",
    },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">📊 Dashboard</h1>

      {stats.low_stock_alerts > 0 && (
        <div className="bg-red-100 border-l-4 border-red-500 p-4 mb-6 rounded">
          ⚠️ <strong>{stats.low_stock_alerts}</strong> products have low stock!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((c, i) => (
          <div
            key={i}
            className={`bg-gradient-to-br ${c.color} text-white p-6 rounded-2xl shadow-lg fade-in`}
          >
            <div className="text-4xl mb-2">{c.icon}</div>
            <p className="text-sm opacity-90">{c.label}</p>
            <p className="text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="bg-white p-6 rounded-2xl shadow"
          style={{ height: "350px" }}
        >
          <h2 className="font-bold mb-4">📈 Sales (Last 7 Days)</h2>
          <div style={{ height: "280px" }}>
            <canvas id="salesChart"></canvas>
          </div>
        </div>
        <div
          className="bg-white p-6 rounded-2xl shadow"
          style={{ height: "350px" }}
        >
          <h2 className="font-bold mb-4">💹 Revenue vs Expense</h2>
          <div style={{ height: "280px" }}>
            <canvas id="revenueChart"></canvas>
          </div>
        </div>
      </div>
    </div>
  );
};

