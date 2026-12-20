import React from "react";
import { Trash2, Loader2 } from "lucide-react";

export default function ConfirmModal({ student, loading, onCancel, onConfirm }) {
  if (!student) return null;

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div className="modal-panel modal-sm">
        <div className="modal-body" style={{ paddingTop: 26 }}>
          <div className="confirm-icon-wrap">
            <Trash2 size={22} />
          </div>
          <h2 className="modal-title" id="confirm-delete-title" style={{ marginBottom: 6 }}>
            Delete Student Record?
          </h2>
          <p style={{ margin: 0, color: "#475569", fontSize: 13.5 }}>
            Are you sure you want to permanently remove <strong>{student.name}</strong> (
            <code>{student.roll_number}</code>)? This action cannot be undone.
          </p>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Loader2 size={15} className="spinner" />}
            Delete Student
          </button>
        </div>
      </div>
    </div>
  );
}
