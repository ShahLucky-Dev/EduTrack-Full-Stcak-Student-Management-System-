const app = require("./app");
const { checkDbConnection } = require("./config/db");

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}`);
  const dbStatus = await checkDbConnection();
  if (dbStatus.connected) {
    console.log("MySQL database connected successfully.");
  } else {
    console.warn(`MySQL connection warning (${dbStatus.code}): ${dbStatus.error}`);
    console.warn("Check your .env file and ensure MySQL is running.");
  }
});
