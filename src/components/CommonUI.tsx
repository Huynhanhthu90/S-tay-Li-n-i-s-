import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileEdit,
  Lock,
  X,
} from 'lucide-react';
import { RecordStatus } from '../types/doi';

export const PioneerEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="36" height="36" rx="8" fill="#C81E1E" />
    <rect x="4.5" y="4.5" width="31" height="31" rx="6" stroke="#FDE047" strokeWidth="1.2" strokeOpacity="0.85" />
    <path
      d="M20 9.5L22.5 16.5L29.8 16.7L24 21.1L26.1 28.2L20 24L13.9 28.2L16 21.1L10.2 16.7L17.5 16.5L20 9.5Z"
      fill="#FACC15"
    />
    <path
      d="M11 31.5C14.5 29.3 25.5 29.3 29 31.5"
      stroke="#FEF08A"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const StatusText: React.FC<{ status: RecordStatus; showLock?: boolean }> = ({
  status,
  showLock = false,
}) => {
  const isLocked = status === 'Đã duyệt' || status === 'Đã nộp';
  const config: Record<RecordStatus, { color: string; icon: React.ReactNode }> = {
    'Nháp': {
      color: 'text-slate-600',
      icon: <FileEdit className="w-3.5 h-3.5 shrink-0 text-slate-400" />,
    },
    'Trình duyệt': {
      color: 'text-amber-700',
      icon: <Clock className="w-3.5 h-3.5 shrink-0 text-amber-600" />,
    },
    'Đã duyệt': {
      color: 'text-emerald-700',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />,
    },
    'Đã nộp': {
      color: 'text-sky-700',
      icon: <FileCheck2 className="w-3.5 h-3.5 shrink-0 text-sky-600" />,
    },
  };

  const item = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${item.color}`}>
      {item.icon}
      <span>{status}</span>
      {showLock && isLocked && (
        <Lock className="w-3 h-3 text-slate-400" aria-label="Hồ sơ đã khóa sổ" />
      )}
    </span>
  );
};

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel,
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg p-6">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 p-2 rounded-lg shrink-0 ${
              danger ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              danger ? 'bg-red-700 hover:bg-red-800' : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ModalShellProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  hasUnsavedChanges?: boolean;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  title,
  subtitle,
  onClose,
  hasUnsavedChanges = false,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  const [confirmDiscard, setConfirmDiscard] = React.useState(false);

  React.useEffect(() => {
    if (!open) setConfirmDiscard(false);
  }, [open]);

  if (!open) return null;

  const handleRequestClose = () => {
    if (hasUnsavedChanges) {
      setConfirmDiscard(true);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className={`w-full ${maxWidthClass} bg-white border border-slate-200 rounded-xl shadow-xl my-8 overflow-hidden`}>
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmDiscard && (
          <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-amber-900">
              Bạn có thay đổi chưa lưu. Bạn có chắc muốn đóng biểu mẫu này không?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
              >
                Tiếp tục nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onClose();
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 rounded-md hover:bg-red-800 whitespace-nowrap"
              >
                Bỏ thay đổi & Đóng
              </button>
            </div>
          </div>
        )}

        <div className="px-6 py-5 max-h-[78vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="py-14 px-6 text-center bg-white border border-slate-200 rounded-xl">
    <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
    <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg transition-colors whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
