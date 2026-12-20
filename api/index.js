// Vercel Serverless Function entry point
// All /api/* requests are rewritten here via vercel.json
const app = require("../backend/app");

module.exports = app;
