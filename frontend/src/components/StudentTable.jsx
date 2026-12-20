import React from "react";
import { Eye, Pencil, Trash2, Loader2, SearchX, Plus } from "lucide-react";
import { getInitials, getAvatarColor, formatDate } from "../constants/options";

export default function StudentTable({
  students,
  loading,
  hasActiveFilters,
  onView,
  onEdit,
  onDelete,
  onResetFilters,
  onOpenAddModal,
}) {
  if (loading) {
    return (
      <div className="loading-state">
        <Loader2 size={28} className="spinner" style={{ color: "#4f46e5" }} />
        <span>Loading students...</span>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <SearchX size={24} />
        </div>
        <h3>{hasActiveFilters ? "No matching students found" : "No students enrolled yet"}</h3>
        <p>
          {hasActiveFilters
            ? "Try adjusting your search keywords or clearing active filters."
            : "Get started by adding your first student record to the system."}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResetFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAddModal}>
            <Plus size={15} />
            Add First Student
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="table-scroll">
        <table className="students-table">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Student</th>
              <th>Course &amp; Sem</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Enrolled</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>
                  <span className="roll-pill">{student.roll_number}</span>
                </td>
                <td>
                  <div className="student-cell">
                    <div
                      className="avatar"
                      style={{ backgroundColor: getAvatarColor(student.name) }}
                    >
                      {getInitials(student.name)}
                    </div>
                    <div>
                      <div className="student-name">{student.name}</div>
                      <div className="student-email">{student.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="course-text">{student.course}</div>
                  <div className="semester-text">Semester {student.semester}</div>
                </td>
                <td style={{ whiteSpace: "nowrap", color: "#334155" }}>{student.phone}</td>
                <td>
                  <span className={`status-pill ${student.status.toLowerCase()}`}>
                    {student.status}
                  </span>
                </td>
                <td style={{ whiteSpace: "nowrap", color: "#64748b", fontSize: 13 }}>
                  {formatDate(student.enrollment_date)}
                </td>
                <td>
                  <div className="actions-cell">
                    <button
                      type="button"
                      className="icon-btn view"
                      title="View details"
                      aria-label={`View ${student.name}`}
                      onClick={() => onView(student)}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn edit"
                      title="Edit student"
                      aria-label={`Edit ${student.name}`}
                      onClick={() => onEdit(student)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn delete"
                      title="Delete student"
                      aria-label={`Delete ${student.name}`}
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="mobile-cards">
        {students.map((student) => (
          <div className="mobile-student-card" key={`m-${student.id}`}>
            <div className="mobile-card-top">
              <div className="student-cell" style={{ minWidth: 0 }}>
                <div
                  className="avatar"
                  style={{ backgroundColor: getAvatarColor(student.name) }}
                >
                  {getInitials(student.name)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="student-name">{student.name}</div>
                  <div className="student-email">{student.email}</div>
                </div>
              </div>
              <span className={`status-pill ${student.status.toLowerCase()}`}>
                {student.status}
              </span>
            </div>

            <div className="mobile-card-meta">
              <div>
                <strong>Roll:</strong> {student.roll_number}
              </div>
              <div>
                <strong>Sem:</strong> {student.semester}
              </div>
              <div>
                <strong>Course:</strong> {student.course}
              </div>
              <div>
                <strong>Phone:</strong> {student.phone}
              </div>
            </div>

            <div className="mobile-card-footer">
              <span style={{ fontSize: 12, color: "#64748b" }}>
                Enrolled {formatDate(student.enrollment_date)}
              </span>
              <div className="actions-cell">
                <button
                  type="button"
                  className="icon-btn view"
                  aria-label={`View ${student.name}`}
                  onClick={() => onView(student)}
                >
                  <Eye size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn edit"
                  aria-label={`Edit ${student.name}`}
                  onClick={() => onEdit(student)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn delete"
                  aria-label={`Delete ${student.name}`}
                  onClick={() => onDelete(student)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
