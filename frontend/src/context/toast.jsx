// TOAST NOTIFICATIONS
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, []);

  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
  };

  return (
    <div
      className={`fixed top-5 right-5 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 fade-in`}
    >
      {message}
    </div>
  );
};

const ToastContext = createContext();

const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);
  const show = (message, type = "info") => setToast({ message, type });

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </ToastContext.Provider>
  );
};

const useToast = () => useContext(ToastContext);

