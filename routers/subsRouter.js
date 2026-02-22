const router = require("express").Router();
const db = require("../jeddit-fake-db-pass");

router.get("/list", (req, res) => {
  const id = req.session.userID;
  const user = id ? db.users.get_byId(id) : null;
  res.render("subsList", { subs: db.subs.list(), user });
});

// router.get("/show/:id", (req, res) => {
//   const id = req.session.userID;
//   const user = id ? { id } : null;
//   const subName = req.params.id;
//   const sub = db.subs.get_byName(subName);
//   const articles = db.articles.get_byFilter((a) => a.sub_name === subName);
//   res.render("subjeddit", {
//     user,
//     articles,
//     sub,
//   });
// });

router.get("/show/:id", (req, res) => {
  const subName = req.params.id;
  const sub = db.subs.get_byName(subName);
  const articles = db.articles.get_byFilter((a) => a.sub_name === subName);

  res.render("subjeddit", {
    articles,
    sub,
  });
});

router.get("/create", (req, res) => {});

router.post("/create", (req, res) => {});

module.exports = router;
