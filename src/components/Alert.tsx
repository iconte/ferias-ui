interface AlertProps {
  type: 'error' | 'success' | 'info';
  message: string;
  errors?: string[];
  onClose?: () => void;
}

export function Alert({ type, message, errors, onClose }: AlertProps) {
  return (
    <div className={`alert alert-${type}`}>
      <div>
        <strong>{message}</strong>
        {errors && errors.length > 0 && (
          <ul>
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
      </div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
}
