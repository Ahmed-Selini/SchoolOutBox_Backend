require("dotenv").config(); // Charge les variables d'environnement
const express = require("express");
const cors = require("cors");
const cookieSession = require("cookie-session");
const path = require('path');


const app = express();

// app.use(cors());
/* for Angular Client (withCredentials) */
app.use(
  cors({
    credentials: true,
    origin: ["http://localhost:4200"],
  })
);

// parse requests of content-type - application/json
app.use(express.json());

// parse requests of content-type - application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

app.use(
  cookieSession({
    name: "bezkoder-session",
    keys: [process.env.COOKIE_SECRET || "default_secret"], // Utilisation de variable d'environnement
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict", // Ajustement selon l'environnement
    secure: process.env.NODE_ENV === "production", // En production, activer secure
  })
);

// database
const db = require("./app/models");
const Role = db.role;

db.sequelize.sync({ force: false }).then(() => {
  console.log("Database synchronized.");
});

// simple route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to bezkoder application." });
});


//static Images Folder
app.use("/Images", express.static("./Images"));
app.use(express.static(path.join(__dirname, "static")));
// rendre le dossier 'Images' public
app.use('/api/Images', express.static(path.join(__dirname, 'Images')));

// routes
require("./app/routes/auth.routes")(app);
require("./app/routes/user.routes")(app);
require("./app/routes/requestSupplice.routes")(app);
require("./app/routes/comment.routes")(app);
require("./app/routes/payment.routes")(app);
require("./app/routes/post.routes")(app);
require("./app/routes/question.routes")(app);
require("./app/routes/replay.routes")(app);
require("./app/routes/requestCategory.routes")(app);
require("./app/routes/requestOffer.routes")(app);
require("./app/routes/role.routes")(app);
require("./app/routes/supplyType.routes")(app);

// set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
