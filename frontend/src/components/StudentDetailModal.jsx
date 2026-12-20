import React from "react";
import {
  X,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  MapPin,
  User,
  GraduationCap,
  Pencil,
} from "lucide-react";
import { getInitials, getAvatarColor, formatDate } from "../constants/options";

export default function StudentDetailModal({ student, onClose, onEdit }) {
  if (!student) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-md">
        <div className="modal-header">
          <h2 className="modal-title" id="student-detail-title">
            Student Profile
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close profile modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-hero">
            <div
              className="avatar lg"
              style={{ backgroundColor: getAvatarColor(student.name) }}
            >
              {getInitials(student.name)}
            </div>
            <div>
              <h3 className="detail-name">{student.name}</h3>
              <div className="detail-meta-row">
                <span className="roll-pill">{student.roll_number}</span>
                <span className={`status-pill ${student.status.toLowerCase()}`}>
                  {student.status}
                </span>
              </div>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">
                <Mail size={12} /> Email
              </div>
              <div className="detail-item-value">{student.email}</div>
            </div>

            <div className="detail-item">
              <div className="detail-item-label">
                <Phone size={12} /> Phone
              </div>
              <div className="detail-item-value">{student.phone}</div>
            </div>

            <div className="detail-item">
              <div className="detail-item-label">
                <BookOpen size={12} /> Course
              </div>
              <div className="detail-item-value">{student.course}</div>
            </div>

            <div className="detail-item">
              <div className="detail-item-label">
                <GraduationCap size={12} /> Semester
              </div>
              <div className="detail-item-value">Semester {student.semester}</div>
            </div>

            <div className="detail-item">
              <div className="detail-item-label">
                <User size={12} /> Gender
              </div>
              <div className="detail-item-value">{student.gender || "—"}</div>
            </div>

            <div className="detail-item">
              <div className="detail-item-label">
                <MapPin size={12} /> City
              </div>
              <div className="detail-item-value">{student.city || "Not specified"}</div>
            </div>

            <div className="detail-item" style={{ gridColumn: "1 / -1" }}>
              <div className="detail-item-label">
                <Calendar size={12} /> Enrollment Date
              </div>
              <div className="detail-item-value">
                {formatDate(student.enrollment_date)}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit(student);
            }}
          >
            <Pencil size={15} />
            Edit Student
          </button>
        </div>
      </div>
    </div>
  );
}
