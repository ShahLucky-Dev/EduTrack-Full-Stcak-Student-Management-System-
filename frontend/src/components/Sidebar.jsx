import React from "react";
import { GraduationCap, LayoutDashboard, Users, PlusCircle, X } from "lucide-react";

export default function Sidebar({
  activeTab,
  onSelectTab,
  onOpenAddModal,
  totalStudents,
  isOpen,
  onClose,
}) {
  function handleNav(tab) {
    onSelectTab(tab);
    onClose();
  }

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark-group">
            <div className="brand-icon">
              <GraduationCap size={22} />
            </div>
            <div>
              <div className="brand-title">EduTrack</div>
              <div className="brand-subtitle">Student Portal</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="nav-section-label">Workspace</div>

          <button
            type="button"
            className={`nav-item ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => handleNav("overview")}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "students" ? "active" : ""}`}
            onClick={() => handleNav("students")}
          >
            <Users size={18} />
            <span>Students</span>
            <span className="nav-badge">{totalStudents}</span>
          </button>

          <div className="nav-section-label" style={{ marginTop: 18 }}>
            Quick Action
          </div>

          <button
            type="button"
            className="nav-item"
            onClick={() => {
              onClose();
              onOpenAddModal();
            }}
          >
            <PlusCircle size={18} />
            <span>Enroll Student</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div>Full-Stack Internship Project</div>
          <div className="sidebar-stack">
            <span className="stack-chip">React</span>
            <span className="stack-chip">Node</span>
            <span className="stack-chip">Express</span>
            <span className="stack-chip">MySQL</span>
          </div>
        </div>
      </aside>
    </>
  );
}
