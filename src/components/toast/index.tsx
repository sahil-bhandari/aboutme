import React, { memo } from "react";
import { CheckIcon } from "../icons";
import "./styles.css";

interface ToastProps {
  message: string | null;
}

const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="toast-portal" role="status" aria-live="polite">
      <div className="toast-pill">
        <span className="toast-icon">
          <CheckIcon size={13} />
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
};

export default memo(Toast);
