const router = require("express").Router();
const db = require("../jeddit-fake-db-pass");
const bcrypt = require("bcrypt");

router.get("/login", (req, res) => {
  const id = req.session.userID || null;
  if (id) return res.redirect(req.get("Referrer") || "/");
  res.render("login");
});

router.post("/login", async (req, res) => {
  let { username, password } = req.body;

  if (!username || !password) {
    return res.send("Please provide username and password");
  }

  try {
    const user = db.users.get_byUsername(username);
    if (!user) {
      return res.send("Invalid login details");
    }

    const match = await bcrypt.compareSync(password, user.password_hash);

    if (!match) {
      return res.send("Invalid login details");
    }
    req.session.userID = user.id;
    res.redirect("/");
  } catch (err) {
    console.log(err);
    return res.status(500).send(`${err}`);
  }
});

router.get("/register", (req, res) => {
  const id = req.session.id || null;
  if (id) return res.redirect(req.get("Referrer") || "/");
  res.render("register");
});

router.post("/register", (req, res) => {
  let { username, password } = req.body;

  if (!username || !password) {
    return res.send("Please provide username and password");
  }

  try {
    db.users.create({ username, password_hash: bcrypt.hashSync(password, 12) });
    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.send(err);
    // remember to implement proper err message here and the other try catch
  }
});

router.post("/logout", (req, res) => {
  req.session.userID = null;
  res.redirect("/");
});

router.get("/profile/:id", (req, res) => {
  const user = db.users.get_byId(req.params.id, {
    with_articles: true,
    with_comments: true,
  });
  res.render("profile", { user });
});

module.exports = router;
