import React from "react";
import { AlertTriangle, Database, RefreshCw, FlaskConical } from "lucide-react";

export default function DbStatusBanner({
  dbMode,
  dbConnected,
  dbError,
  checkingDb,
  onRetry,
  onEnableDemo,
  onExitDemo,
}) {
  if (dbMode === "demo") {
    return (
      <div className="db-banner demo-banner" role="status">
        <div className="db-banner-left">
          <FlaskConical size={20} className="db-banner-icon" />
          <div>
            <h3>Running in Offline Demo Mode</h3>
            <p>
              Changes are saved locally in your browser (<code>localStorage</code>) and not sent to
              MySQL. Click reconnect whenever your database server is ready.
            </p>
          </div>
        </div>
        <div className="db-banner-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onExitDemo}
            disabled={checkingDb}
          >
            <Database size={14} />
            Reconnect to MySQL
          </button>
        </div>
      </div>
    );
  }

  if (dbConnected !== false) {
    return null;
  }

  return (
    <div className="db-banner" role="alert">
      <div className="db-banner-left">
        <AlertTriangle size={20} className="db-banner-icon" />
        <div>
          <h3>Unable to connect to MySQL API</h3>
          <p>
            {dbError || "Make sure Express backend and MySQL are running."} Verify your{" "}
            <code>.env</code> credentials and run <code>npm run db:init</code> to create the
            schema and seed sample students.
          </p>
        </div>
      </div>
      <div className="db-banner-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRetry}
          disabled={checkingDb}
        >
          <RefreshCw size={14} className={checkingDb ? "spinner" : ""} />
          {checkingDb ? "Checking..." : "Retry Connection"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onEnableDemo}
        >
          Try Offline Demo
        </button>
      </div>
    </div>
  );
}
