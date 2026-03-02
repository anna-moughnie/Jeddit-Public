const router = require("express").Router();
const db = require("../jeddit-fake-db-exemp");
const bcrypt = require("bcrypt");

router.get("/login", (req, res) => {
  const id = req.session.userID || null;
  if (id) return res.redirect(req.get("Referrer") || "/");
  res.render("users/login");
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
  const id = req.session.userID || null;
  if (id) return res.redirect(req.get("Referrer") || "/");

  res.render("users/register");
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
    return res.status(500).send(`${err}`);
  }
});

router.post("/logout", (req, res) => {
  req.session.userID = null;
  res.redirect("/");
});

router.get("/profile/:id", (req, res) => {
  const ordering = req.query.ordering;

  const sorters = {
    top: (a, b) => b.upvotes - b.downvotes - (a.upvotes - a.downvotes),

    ragebait: (a, b) => b.upvotes + b.downvotes - (a.upvotes + a.downvotes),

    new: (a, b) => b.ts - a.ts,

    old: (a, b) => a.ts - b.ts,
  };

  const user = db.users.get_byUsername(req.params.id, {
    withArticles: true,
    withComments: true,
    order_by: sorters[ordering],
  });

  if (!user) {
    return res.status(404).send("Error: User not found");
  }

  res.render("users/profile", { userObj: user });
});

module.exports = router;
