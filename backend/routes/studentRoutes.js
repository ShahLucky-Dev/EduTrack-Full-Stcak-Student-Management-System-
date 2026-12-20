const express = require("express");
const {
  getStudents,
  getStudentStats,
  exportStudentsCsv,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
const {
  validateStudentMiddleware,
  validateIdParam,
} = require("../middleware/validateStudent");

const router = express.Router();

// Static routes MUST be registered before /:id
router.get("/stats", getStudentStats);
router.get("/export", exportStudentsCsv);

router.get("/", getStudents);
router.get("/:id", validateIdParam, getStudentById);
router.post("/", validateStudentMiddleware, createStudent);
router.put("/:id", validateIdParam, validateStudentMiddleware, updateStudent);
router.delete("/:id", validateIdParam, deleteStudent);

module.exports = router;
