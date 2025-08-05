import React from 'react';
import ReactDOM from 'react-dom';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ExclamationCircleIcon } from './icons/ExclamationCircleIcon';

export interface ToastData {
  id: number;
  message: string;
  type: 'success' | 'error';
}

interface ToastProps {
  toasts: ToastData[];
}

const Toast: React.FC<ToastProps> = ({ toasts }) => {
  const portalRoot = document.getElementById('toast-container');
  if (!portalRoot) return null;

  return ReactDOM.createPortal(
    <>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type}`}
        >
          {toast.type === 'success' ? <CheckCircleIcon className="w-6 h-6 me-3"/> : <ExclamationCircleIcon className="w-6 h-6 me-3"/>}
          <p className="font-semibold">{toast.message}</p>
        </div>
      ))}
    </>,
    portalRoot
  );
};

export default Toast;
