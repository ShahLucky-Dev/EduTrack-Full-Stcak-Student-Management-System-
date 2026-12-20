import React from "react";
import { BarChart3 } from "lucide-react";
import { AVATAR_COLORS } from "../constants/options";

export default function CourseChart({ distribution = [], total = 0 }) {
  const maxCount = distribution.reduce((max, item) => Math.max(max, item.count), 0);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Course Distribution</h2>
          <p className="card-subtitle">Students enrolled across each program</p>
        </div>
        <BarChart3 size={18} style={{ color: "#64748b" }} />
      </div>

      <div className="card-body">
        {distribution.length === 0 ? (
          <div className="empty-state" style={{ padding: "24px 12px" }}>
            <p style={{ margin: 0 }}>No course data yet. Add students to see statistics.</p>
          </div>
        ) : (
          <div className="course-bars">
            {distribution.map((item, idx) => {
              const barWidth = maxCount > 0 ? Math.max(8, (item.count / maxCount) * 100) : 0;
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];

              return (
                <div className="course-bar-row" key={item.course}>
                  <div className="course-bar-meta">
                    <span className="course-bar-name">{item.course}</span>
                    <span className="course-bar-count">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="course-bar-track">
                    <div
                      className="course-bar-fill"
                      style={{ width: `${barWidth}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
