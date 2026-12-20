export const DEFAULT_COURSES = [
  "B.Tech Computer Science",
  "Data Science & AI",
  "Full Stack Web Dev",
  "Cloud Computing",
  "Cyber Security",
  "BCA",
  "MCA",
  "BBA",
];

export const STATUS_OPTIONS = ["Active", "Inactive", "Graduated"];
export const GENDER_OPTIONS = ["Male", "Female", "Other"];
export const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest Added" },
  { value: "oldest", label: "Oldest Added" },
  { value: "name_asc", label: "Name (A–Z)" },
  { value: "name_desc", label: "Name (Z–A)" },
  { value: "roll_asc", label: "Roll No (A–Z)" },
  { value: "semester_desc", label: "Semester (High–Low)" },
  { value: "enrollment_desc", label: "Enrollment Date" },
];

export const AVATAR_COLORS = [
  "#4f46e5",
  "#0891b2",
  "#059669",
  "#7c3aed",
  "#db2777",
  "#d97706",
  "#2563eb",
  "#0d9488",
];

export function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarColor(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const parsed = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr).slice(0, 10);
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
