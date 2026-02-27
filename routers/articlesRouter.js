const router = require("express").Router();
const db = require("../jeddit-fake-db-pass");
const requireLogin = require("../middleware/requireLogin");

router.get("/show/:id", (req, res) => {
  const articleID = req.params.id;
  const article = db.articles.get_byId(articleID, {
    withComments: true,
    withCreator: true,
  });

  res.render("article", { article });
});

router.get("/create", requireLogin, (req, res) => {
  const subName = req.query.subName;
  const sub = db.subs.get_byName(subName);
  res.render("createArticle", { sub });
});

router.post("/create", (req, res) => {
  const { subName, title, link, content } = req.body;
  try {
    const article = db.articles.create({
      sub: subName,
      title,
      creator: req.session.userID,
      link,
      text: content,
    });
    res.redirect(`/articles/show/${article.id}`);
  } catch (err) {
    console.log(err);
    res.send(`${err}`);
  }
});

router.get("/edit/:id", (req, res) => {});

router.post("/edit/:id", (req, res) => {});

router.get("/delete/:id", (req, res) => {});

router.post("/delete/:id", (req, res) => {});

module.exports = router;
