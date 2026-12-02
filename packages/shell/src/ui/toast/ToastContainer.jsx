import "./toast.css";

const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="mk-toast-stack">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`alert alert-${toast.type || "info"} mk-toast`}
          role="alert"
        >
          <div>
            <div className="mk-toast-title">
              {toast.title}
            </div>

            <div className="mk-toast-message">
              {toast.message}
            </div>
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            className="btn-close"
            aria-label="Fermer"
          />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;