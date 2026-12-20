import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  X,
  Download,
  RotateCcw,
  ArrowRight,
  Clock,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DbStatusBanner from "./components/DbStatusBanner";
import StatsCards from "./components/StatsCards";
import CourseChart from "./components/CourseChart";
import StudentTable from "./components/StudentTable";
import Pagination from "./components/Pagination";
import StudentFormModal from "./components/StudentFormModal";
import StudentDetailModal from "./components/StudentDetailModal";
import ConfirmModal from "./components/ConfirmModal";
import ToastContainer from "./components/Toast";
import {
  checkApiHealth,
  fetchStudents,
  fetchStudentStats,
  createStudent,
  updateStudent,
  deleteStudent,
  getExportCsvUrl,
} from "./services/api";
import {
  DEFAULT_COURSES,
  STATUS_OPTIONS,
  SORT_OPTIONS,
  getInitials,
  getAvatarColor,
  formatDate,
} from "./constants/options";
import { INITIAL_DEMO_STUDENTS } from "./data/demoStudents";

const DEMO_STORAGE_KEY = "edutrack_demo_students_v1";
const PAGE_LIMIT = 8;
const ENV_DEMO_DEFAULT = String(import.meta.env.VITE_DEMO_MODE).toLowerCase() === "true";

const EMPTY_STATS = {
  summary: { total: 0, active: 0, inactive: 0, graduated: 0, totalCourses: 0 },
  courseDistribution: [],
  availableCourses: [],
  recentStudents: [],
};

function loadDemoRecords() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Reset corrupted storage
  }
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_STUDENTS));
  return [...INITIAL_DEMO_STUDENTS];
}

function saveDemoRecords(records) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(records));
}

function computeDemoStats(records) {
  const counts = {};
  let active = 0;
  let inactive = 0;
  let graduated = 0;

  for (const s of records) {
    if (s.status === "Active") active += 1;
    else if (s.status === "Inactive") inactive += 1;
    else if (s.status === "Graduated") graduated += 1;
    counts[s.course] = (counts[s.course] || 0) + 1;
  }

  const courseDistribution = Object.entries(counts)
    .map(([course, count]) => ({ course, count }))
    .sort((a, b) => b.count - a.count || a.course.localeCompare(b.course));

  const recentStudents = [...records]
    .sort(
      (a, b) =>
        String(b.enrollment_date).localeCompare(String(a.enrollment_date)) ||
        b.id - a.id
    )
    .slice(0, 5);

  return {
    summary: {
      total: records.length,
      active,
      inactive,
      graduated,
      totalCourses: Object.keys(counts).length,
    },
    courseDistribution,
    availableCourses: Object.keys(counts).sort(),
    recentStudents,
  };
}

function queryDemoRecords(records, { search, course, status, sort, page, limit }) {
  const q = search.trim().toLowerCase();
  let filtered = records.filter((s) => {
    if (course !== "All" && s.course !== course) return false;
    if (status !== "All" && s.status !== status) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.roll_number.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      (s.city || "").toLowerCase().includes(q)
    );
  });

  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case "oldest":
        return a.id - b.id;
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "name_desc":
        return b.name.localeCompare(a.name);
      case "roll_asc":
        return a.roll_number.localeCompare(b.roll_number);
      case "semester_desc":
        return b.semester - a.semester || a.name.localeCompare(b.name);
      case "enrollment_desc":
        return (
          String(b.enrollment_date).localeCompare(String(a.enrollment_date)) ||
          b.id - a.id
        );
      case "newest":
      default:
        return b.id - a.id;
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;

  return {
    data: filtered.slice(offset, offset + limit),
    pagination: { total, page: safePage, limit, totalPages },
  };
}

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Database connection state (honest mode — never silently hides DB errors)
  const [dbMode, setDbMode] = useState(ENV_DEMO_DEFAULT ? "demo" : "api");
  const [dbConnected, setDbConnected] = useState(null);
  const [dbError, setDbError] = useState("");
  const [checkingDb, setCheckingDb] = useState(false);

  // Data state
  const [stats, setStats] = useState(EMPTY_STATS);
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  // Query state
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  // Modal state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast state
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(1);

  const addToast = useCallback((type, message) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Debounce search input to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Close open modals with Escape key
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== "Escape") return;
      if (deletingStudent && !isDeleting) setDeletingStudent(null);
      else if (viewingStudent) setViewingStudent(null);
      else if (formModalOpen && !isSubmitting) setFormModalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deletingStudent, isDeleting, viewingStudent, formModalOpen, isSubmitting]);

  // Verify live backend + MySQL health
  const verifyHealth = useCallback(async () => {
    setCheckingDb(true);
    try {
      const health = await checkApiHealth();
      if (health.database === "connected") {
        setDbConnected(true);
        setDbError("");
        return true;
      }
      setDbConnected(false);
      setDbError(health.error || "MySQL database is not connected.");
      return false;
    } catch (err) {
      const serverMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Cannot reach the Express API server. Ensure the backend is running on port 5000.";
      setDbConnected(false);
      setDbError(serverMsg);
      return false;
    } finally {
      setCheckingDb(false);
    }
  }, []);

  const refreshStats = useCallback(
    async (mode = dbMode) => {
      if (mode === "demo") {
        setStats(computeDemoStats(loadDemoRecords()));
        return;
      }
      try {
        const data = await fetchStudentStats();
        setStats(data);
      } catch (err) {
        if (err.response?.status === 503 || !err.response) {
          setDbConnected(false);
          setDbError(
            err.response?.data?.message ||
              "Database connection lost while fetching statistics."
          );
        }
      }
    },
    [dbMode]
  );

  const loadStudents = useCallback(
    async (mode = dbMode) => {
      setLoading(true);
      const queryParams = {
        search: debouncedSearch,
        course: courseFilter,
        status: statusFilter,
        sort: sortBy,
        page,
        limit: PAGE_LIMIT,
      };

      if (mode === "demo") {
        const res = queryDemoRecords(loadDemoRecords(), queryParams);
        setStudents(res.data);
        setPagination(res.pagination);
        setLoading(false);
        return;
      }

      try {
        const apiParams = { sort: sortBy, page, limit: PAGE_LIMIT };
        if (debouncedSearch) apiParams.search = debouncedSearch;
        if (courseFilter !== "All") apiParams.course = courseFilter;
        if (statusFilter !== "All") apiParams.status = statusFilter;

        const res = await fetchStudents(apiParams);
        setStudents(res.data);
        setPagination(res.pagination);
        setDbConnected(true);
        setDbError("");
      } catch (err) {
        const msg =
          err.response?.data?.message ||
          "Failed to fetch student records from the server.";
        if (err.response?.status === 503 || !err.response) {
          setDbConnected(false);
          setDbError(msg);
        } else {
          addToast("error", msg);
        }
        setStudents([]);
      } finally {
        setLoading(false);
      }
    },
    [dbMode, debouncedSearch, courseFilter, statusFilter, sortBy, page, addToast]
  );

  // Initial load
  useEffect(() => {
    let active = true;
    async function init() {
      if (dbMode === "demo") {
        setDbConnected(false);
        setStats(computeDemoStats(loadDemoRecords()));
        return;
      }
      const ok = await verifyHealth();
      if (!active) return;
      if (ok) {
        await refreshStats("api");
      } else {
        setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
    // Only re-run when mode switches
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbMode]);

  // Refetch students whenever search, filters, sort, or page changes
  useEffect(() => {
    if (dbMode === "demo" || dbConnected === true) {
      loadStudents(dbMode);
    }
  }, [debouncedSearch, courseFilter, statusFilter, sortBy, page, dbMode, dbConnected, loadStudents]);

  async function handleRetryConnection() {
    const ok = await verifyHealth();
    if (ok) {
      addToast("success", "Connected to MySQL database successfully!");
      await Promise.all([refreshStats("api"), loadStudents("api")]);
    } else {
      addToast("error", "Still unable to reach MySQL. Check server logs and .env.");
    }
  }

  function handleEnableDemo() {
    setDbMode("demo");
    addToast("info", "Switched to Offline Demo Mode (localStorage).");
  }

  async function handleExitDemo() {
    setDbMode("api");
    addToast("info", "Attempting to reconnect to MySQL API...");
  }

  function handleOpenAddModal() {
    setEditingStudent(null);
    setFormModalOpen(true);
  }

  function handleOpenEditModal(student) {
    setEditingStudent(student);
    setFormModalOpen(true);
  }

  async function handleSaveStudent(payload) {
    setIsSubmitting(true);

    if (dbMode === "demo") {
      const records = loadDemoRecords();
      const dupEmail = records.find(
        (r) =>
          r.email.toLowerCase() === payload.email.toLowerCase() &&
          (!editingStudent || r.id !== editingStudent.id)
      );
      if (dupEmail) {
        setIsSubmitting(false);
        return {
          fieldErrors: { email: "A student with this email already exists." },
        };
      }
      const dupRoll = records.find(
        (r) =>
          r.roll_number.toUpperCase() === payload.roll_number.toUpperCase() &&
          (!editingStudent || r.id !== editingStudent.id)
      );
      if (dupRoll) {
        setIsSubmitting(false);
        return {
          fieldErrors: { roll_number: "A student with this roll number already exists." },
        };
      }

      let updated;
      if (editingStudent) {
        updated = records.map((r) =>
          r.id === editingStudent.id ? { ...r, ...payload } : r
        );
        addToast("success", `Updated ${payload.name} (Demo Mode).`);
      } else {
        const nextId = records.reduce((max, r) => Math.max(max, r.id), 0) + 1;
        updated = [{ id: nextId, ...payload }, ...records];
        addToast("success", `Added ${payload.name} (Demo Mode).`);
      }

      saveDemoRecords(updated);
      setStats(computeDemoStats(updated));
      setFormModalOpen(false);
      setEditingStudent(null);
      setIsSubmitting(false);
      await loadStudents("demo");
      return { ok: true };
    }

    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, payload);
        addToast("success", `${payload.name} updated successfully.`);
      } else {
        await createStudent(payload);
        addToast("success", `${payload.name} enrolled successfully.`);
      }

      setFormModalOpen(false);
      setEditingStudent(null);
      await Promise.all([refreshStats("api"), loadStudents("api")]);
      return { ok: true };
    } catch (err) {
      const apiData = err.response?.data;
      if (apiData?.errors) {
        addToast("error", apiData.message || "Please fix validation errors.");
        return { fieldErrors: apiData.errors };
      }
      addToast("error", apiData?.message || "Failed to save student record.");
      return { ok: false };
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingStudent) return;
    setIsDeleting(true);

    if (dbMode === "demo") {
      const updated = loadDemoRecords().filter((r) => r.id !== deletingStudent.id);
      saveDemoRecords(updated);
      setStats(computeDemoStats(updated));
      addToast("success", `Deleted ${deletingStudent.name} (Demo Mode).`);
      setDeletingStudent(null);
      setIsDeleting(false);
      await loadStudents("demo");
      return;
    }

    try {
      await deleteStudent(deletingStudent.id);
      addToast("success", `${deletingStudent.name} deleted successfully.`);
      setDeletingStudent(null);
      await Promise.all([refreshStats("api"), loadStudents("api")]);
    } catch (err) {
      addToast("error", err.response?.data?.message || "Failed to delete student.");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleResetFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setCourseFilter("All");
    setStatusFilter("All");
    setSortBy("newest");
    setPage(1);
  }

  function handleExportCsv() {
    if (dbMode === "demo") {
      const { data } = queryDemoRecords(loadDemoRecords(), {
        search: debouncedSearch,
        course: courseFilter,
        status: statusFilter,
        sort: sortBy,
        page: 1,
        limit: 10000,
      });
      const headers = [
        "ID",
        "Roll Number",
        "Name",
        "Email",
        "Phone",
        "Course",
        "Semester",
        "Gender",
        "Status",
        "City",
        "Enrollment Date",
      ];
      const csvLines = [
        headers.map(escapeCsvCell).join(","),
        ...data.map((r) =>
          [
            r.id,
            r.roll_number,
            r.name,
            r.email,
            r.phone,
            r.course,
            r.semester,
            r.gender,
            r.status,
            r.city || "",
            r.enrollment_date,
          ]
            .map(escapeCsvCell)
            .join(",")
        ),
      ];
      const blob = new Blob([csvLines.join("\r\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `students-demo-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      addToast("success", "Exported demo student list to CSV.");
      return;
    }

    const url = getExportCsvUrl({
      search: debouncedSearch,
      course: courseFilter,
      status: statusFilter,
      sort: sortBy,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const courseFilterOptions = Array.from(
    new Set([...DEFAULT_COURSES, ...(stats.availableCourses || [])])
  ).sort();

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    courseFilter !== "All" ||
    statusFilter !== "All" ||
    sortBy !== "newest";

  const canModify = dbMode === "demo" || dbConnected === true;

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddModal={handleOpenAddModal}
        totalStudents={stats.summary.total}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <Header
          activeTab={activeTab}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenAddModal={handleOpenAddModal}
          dbMode={dbMode}
          dbConnected={dbConnected}
          disableAdd={!canModify}
        />

        <main className="content-area">
          <DbStatusBanner
            dbMode={dbMode}
            dbConnected={dbConnected}
            dbError={dbError}
            checkingDb={checkingDb}
            onRetry={handleRetryConnection}
            onEnableDemo={handleEnableDemo}
            onExitDemo={handleExitDemo}
          />

          {activeTab === "overview" ? (
            <>
              <StatsCards summary={stats.summary} />

              <div className="overview-grid">
                <CourseChart
                  distribution={stats.courseDistribution}
                  total={stats.summary.total}
                />

                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Recently Enrolled</h2>
                      <p className="card-subtitle">Latest 5 student enrollments</p>
                    </div>
                    <Clock size={18} style={{ color: "#64748b" }} />
                  </div>

                  {stats.recentStudents.length === 0 ? (
                    <div className="empty-state" style={{ padding: "32px 16px" }}>
                      <p style={{ margin: 0 }}>No students enrolled yet.</p>
                    </div>
                  ) : (
                    <div className="recent-list">
                      {stats.recentStudents.map((s) => (
                        <div
                          className="recent-item"
                          key={`recent-${s.id}`}
                          onClick={() => setViewingStudent(s)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") setViewingStudent(s);
                          }}
                        >
                          <div
                            className="avatar"
                            style={{ backgroundColor: getAvatarColor(s.name) }}
                          >
                            {getInitials(s.name)}
                          </div>
                          <div className="recent-info">
                            <div className="recent-name">{s.name}</div>
                            <div className="recent-sub">
                              {s.course} • Sem {s.semester}
                            </div>
                          </div>
                          <div className="recent-date">{formatDate(s.enrollment_date)}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      padding: "12px 20px",
                      borderTop: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      borderRadius: "0 0 12px 12px",
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ width: "100%", justifyContent: "center" }}
                      onClick={() => setActiveTab("students")}
                    >
                      View Full Student Directory
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <section className="card">
              <div className="toolbar">
                <div className="toolbar-left">
                  <div className="search-box">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search name, roll no, email, phone..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      aria-label="Search students"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        onClick={() => setSearchInput("")}
                        aria-label="Clear search"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <select
                    className="filter-select"
                    value={courseFilter}
                    onChange={(e) => {
                      setCourseFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by course"
                  >
                    <option value="All">All Courses</option>
                    {courseFilterOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    className="filter-select"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by status"
                  >
                    <option value="All">All Statuses</option>
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <select
                    className="filter-select"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Sort students"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Sort: {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="toolbar-right">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={handleResetFilters}
                    >
                      <RotateCcw size={14} />
                      Reset
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleExportCsv}
                    disabled={!canModify || pagination.total === 0}
                  >
                    <Download size={14} />
                    Export CSV
                  </button>
                </div>
              </div>

              <StudentTable
                students={students}
                loading={loading}
                hasActiveFilters={hasActiveFilters}
                onView={setViewingStudent}
                onEdit={handleOpenEditModal}
                onDelete={setDeletingStudent}
                onResetFilters={handleResetFilters}
                onOpenAddModal={handleOpenAddModal}
              />

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                onPageChange={setPage}
              />
            </section>
          )}
        </main>
      </div>

      <StudentFormModal
        isOpen={formModalOpen}
        student={editingStudent}
        availableCourses={stats.availableCourses}
        isSubmitting={isSubmitting}
        onClose={() => {
          setFormModalOpen(false);
          setEditingStudent(null);
        }}
        onSubmit={handleSaveStudent}
      />

      <StudentDetailModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleOpenEditModal}
      />

      <ConfirmModal
        student={deletingStudent}
        loading={isDeleting}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
