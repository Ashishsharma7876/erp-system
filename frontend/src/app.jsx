// MAIN APP
const App = () => {
  const { user } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [authPage, setAuthPage] = useState("login");

  if (!user) {
    return authPage === "login" ? (
      <LoginPage onNavigate={setAuthPage} />
    ) : (
      <RegisterPage onNavigate={setAuthPage} />
    );
  }

  const pages = {
    dashboard: <Dashboard />,
    hr: <HRPage />,
    finance: <FinancePage />,
    inventory: <InventoryPage />,
    sales: <SalesPage />,
    purchase: <PurchasePage />,
    admin: <AdminPage />,
  };

  return (
    <div className="flex">
      <Sidebar current={page} onNavigate={setPage} />
      <div className="ml-64 flex-1 min-h-screen bg-gray-100">{pages[page]}</div>
    </div>
  );
};

const Root = () => (
  <ToastProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ToastProvider>
);

ReactDOM.createRoot(document.getElementById("root")).render(<Root />);

