require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware configuration
app.use(cors());
// Increase payload size limit for handling large base64 images
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve uploads globally
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const studentsRoute = require("./routes/students/students");
const teachersRoute = require("./routes/teachers/teachers");
const modulesRoute = require("./routes/modules/modules");
const notesRoute = require("./routes/notes/notes");
const pvRoute = require("./routes/pv/pv");
const statistiquesRoute = require("./routes/statistiques/statistiques");
const authRoute = require("./routes/auth/auth");
const mailRoutes = require("./routes/mail/mail");
const mailpvRoutes = require("./routes/mail/mailpv");
const mailmodulesRoutes = require("./routes/mail/mailmodules"); 
// Uncomment if needed: const dashboardRoute = require("./routes/dashboard/dashboard");

app.use("/api/students", studentsRoute);
app.use("/api/teachers", teachersRoute);
app.use("/api/modules", modulesRoute);
app.use("/api/notes", notesRoute);
app.use("/api/pv", pvRoute);
app.use("/api/statistiques", statistiquesRoute);
app.use("/api/auth", authRoute);
app.use("/api/mail", mailRoutes);
app.use("/api/mailpv", mailpvRoutes);
app.use("/api/mail", mailmodulesRoutes); 
// Uncomment if needed: app.use("/api/dashboard", dashboardRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Express API running on http://localhost:${PORT}`));