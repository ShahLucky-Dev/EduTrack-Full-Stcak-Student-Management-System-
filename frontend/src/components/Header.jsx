import React from "react";
import { Menu, Plus } from "lucide-react";

export default function Header({
  activeTab,
  onOpenMenu,
  onOpenAddModal,
  dbMode,
  dbConnected,
  disableAdd,
}) {
  const title = activeTab === "overview" ? "Dashboard Overview" : "Student Directory";
  const subtitle =
    activeTab === "overview"
      ? "Real-time enrollment summary and course breakdown"
      : "Search, filter, update, export, and manage student records";

  let statusClass = "disconnected";
  let statusText = "MySQL Disconnected";

  if (dbMode === "demo") {
    statusClass = "demo";
    statusText = "Offline Demo Mode";
  } else if (dbConnected === true) {
    statusClass = "connected";
    statusText = "MySQL Connected";
  } else if (dbConnected === null) {
    statusClass = "demo";
    statusText = "Checking DB...";
  }

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="header-right">
        <div className={`status-indicator ${statusClass}`} title={statusText}>
          <span className="status-dot" />
          <span className="label-text">{statusText}</span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onOpenAddModal}
          disabled={disableAdd}
        >
          <Plus size={17} />
          <span className="add-btn-label">Add Student</span>
        </button>
      </div>
    </header>
  );
}
