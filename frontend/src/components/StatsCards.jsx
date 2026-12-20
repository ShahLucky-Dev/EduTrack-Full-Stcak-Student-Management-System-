import React from "react";
import { Users, UserCheck, Award, BookOpen } from "lucide-react";

export default function StatsCards({ summary }) {
  const activePct =
    summary.total > 0 ? Math.round((summary.active / summary.total) * 100) : 0;

  const cards = [
    {
      label: "Total Students",
      value: summary.total,
      meta: `${summary.inactive} inactive`,
      icon: Users,
      tone: "indigo",
    },
    {
      label: "Active Students",
      value: summary.active,
      meta: `${activePct}% of total enrollment`,
      icon: UserCheck,
      tone: "emerald",
    },
    {
      label: "Graduated",
      value: summary.graduated,
      meta: "Completed program",
      icon: Award,
      tone: "violet",
    },
    {
      label: "Courses Offered",
      value: summary.totalCourses,
      meta: "Distinct active programs",
      icon: BookOpen,
      tone: "amber",
    },
  ];

  return (
    <section className="stats-grid" aria-label="Enrollment statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div className="stat-card" key={card.label}>
            <div>
              <div className="stat-label">{card.label}</div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-meta">{card.meta}</div>
            </div>
            <div className={`stat-icon ${card.tone}`}>
              <Icon size={22} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
