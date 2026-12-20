import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import {
  DEFAULT_COURSES,
  GENDER_OPTIONS,
  STATUS_OPTIONS,
  SEMESTER_OPTIONS,
} from "../constants/options";

const EMPTY_FORM = {
  roll_number: "",
  name: "",
  email: "",
  phone: "",
  course: DEFAULT_COURSES[0],
  semester: 1,
  gender: "Male",
  status: "Active",
  city: "",
  enrollment_date: new Date().toISOString().slice(0, 10),
};

function validateClient(form) {
  const errs = {};
  if (!form.roll_number.trim()) {
    errs.roll_number = "Roll number is required.";
  } else if (!/^[A-Za-z0-9_-]{3,30}$/.test(form.roll_number.trim())) {
    errs.roll_number = "Use 3–30 letters, numbers, hyphens, or underscores.";
  }

  if (!form.name.trim() || form.name.trim().length < 2) {
    errs.name = "Enter at least 2 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errs.email = "Enter a valid email address.";
  }

  const digits = form.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    errs.phone = "Enter a valid 10–15 digit phone number.";
  }

  if (!form.course.trim()) {
    errs.course = "Select or enter a course.";
  }

  const sem = Number(form.semester);
  if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
    errs.semester = "Choose semester 1–8.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.enrollment_date)) {
    errs.enrollment_date = "Choose a valid date.";
  }

  return errs;
}

export default function StudentFormModal({
  isOpen,
  student,
  availableCourses,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const courseOptions = Array.from(
    new Set([...DEFAULT_COURSES, ...(availableCourses || [])])
  ).sort();

  useEffect(() => {
    if (!isOpen) return;
    if (student) {
      setForm({
        roll_number: student.roll_number || "",
        name: student.name || "",
        email: student.email || "",
        phone: student.phone || "",
        course: student.course || DEFAULT_COURSES[0],
        semester: Number(student.semester) || 1,
        gender: student.gender || "Male",
        status: student.status || "Active",
        city: student.city || "",
        enrollment_date: student.enrollment_date
          ? String(student.enrollment_date).slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        enrollment_date: new Date().toISOString().slice(0, 10),
      });
    }
    setErrors({});
  }, [isOpen, student]);

  if (!isOpen) return null;

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const clientErrors = validateClient(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      ...form,
      roll_number: form.roll_number.trim().toUpperCase(),
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      course: form.course.trim(),
      semester: Number(form.semester),
      city: form.city.trim(),
    };

    const result = await onSubmit(payload);
    if (result?.fieldErrors) {
      setErrors(result.fieldErrors);
    }
  }

  const isEditing = Boolean(student);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 className="modal-title" id="student-form-title">
              {isEditing ? "Edit Student Record" : "Enroll New Student"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="roll_number">
                  Roll Number <span className="required-mark">*</span>
                </label>
                <input
                  id="roll_number"
                  type="text"
                  className={`form-input ${errors.roll_number ? "invalid" : ""}`}
                  placeholder="e.g. CS2025015"
                  value={form.roll_number}
                  onChange={(e) => handleChange("roll_number", e.target.value)}
                />
                {errors.roll_number && (
                  <span className="field-error">{errors.roll_number}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="name">
                  Full Name <span className="required-mark">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  className={`form-input ${errors.name ? "invalid" : ""}`}
                  placeholder="e.g. Aarav Sharma"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="email">
                  Email Address <span className="required-mark">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  className={`form-input ${errors.email ? "invalid" : ""}`}
                  placeholder="student@college.edu"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="phone">
                  Phone Number <span className="required-mark">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  className={`form-input ${errors.phone ? "invalid" : ""}`}
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="course">
                  Course <span className="required-mark">*</span>
                </label>
                <select
                  id="course"
                  className={`form-input ${errors.course ? "invalid" : ""}`}
                  value={form.course}
                  onChange={(e) => handleChange("course", e.target.value)}
                >
                  {courseOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {errors.course && <span className="field-error">{errors.course}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="semester">
                  Semester <span className="required-mark">*</span>
                </label>
                <select
                  id="semester"
                  className={`form-input ${errors.semester ? "invalid" : ""}`}
                  value={form.semester}
                  onChange={(e) => handleChange("semester", e.target.value)}
                >
                  {SEMESTER_OPTIONS.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
                {errors.semester && <span className="field-error">{errors.semester}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="gender">
                  Gender
                </label>
                <select
                  id="gender"
                  className="form-input"
                  value={form.gender}
                  onChange={(e) => handleChange("gender", e.target.value)}
                >
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="status">
                  Status
                </label>
                <select
                  id="status"
                  className="form-input"
                  value={form.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Pune"
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="enrollment_date">
                  Enrollment Date <span className="required-mark">*</span>
                </label>
                <input
                  id="enrollment_date"
                  type="date"
                  className={`form-input ${errors.enrollment_date ? "invalid" : ""}`}
                  value={form.enrollment_date}
                  onChange={(e) => handleChange("enrollment_date", e.target.value)}
                />
                {errors.enrollment_date && (
                  <span className="field-error">{errors.enrollment_date}</span>
                )}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="spinner" />}
              {isEditing ? "Save Changes" : "Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
