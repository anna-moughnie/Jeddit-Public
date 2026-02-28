const express = require("express");
const bodyParser = require("body-parser");
const cookieSession = require("cookie-session");
const requireLogin = require("./middleware/requireLogin");

const db = require("./jeddit-fake-db-exemp");
const usersRouter = require("./routers/usersRouter.js");
const subsRouter = require("./routers/subsRouter.js");
const articlesRouter = require("./routers/articlesRouter.js");
const commentsRouter = require("./routers/commentsRouter.js");

const app = express();
const port = 3000;

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: false }));

app.use(
  cookieSession({
    name: "session",
    keys: [process.env.key1],
  }),
);

app.use((req, res, next) => {
  const id = req.session.userID;
  res.locals.user = id ? db.users.get_byId(id) : null;
  next();
});

app.set("view engine", "ejs");

// I personally made two custom middlewares here.  You might want to, if it helps you.

app.use("/subs", subsRouter);
app.use("/articles", articlesRouter);
app.use("/comments", requireLogin, commentsRouter);
app.use("/users", usersRouter);

app.get("/", (req, res) => {
  // res.send("Hello, World");
  res.redirect("/subs/list");
});

app.get("/debugpage", (req, res) => {
  res.render("debugpage");
});

app.get("/debug_db", (req, res) => {
  db.debug.log_debug();
  res.send("check the server console.   <a href='/'>To Home</a>");
});

app.post("/reset_db", (req, res) => {
  db.debug.reset_and_seed();
  db.debug.log_debug();
  res.send(
    "database reset; check the server console.   <a href='/'>To Home</a>",
  );
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
