const router = require("express").Router();
const db = require("../jeddit-fake-db-pass");

router.get("/show/:id", (req, res) => {
  const articleID = req.params.id;
  const article = db.articles.get_byId(articleID, {
    withComments: true,
    withCreator: true,
  });

  res.render("article", { article });
});

router.get("/create", (req, res) => {});

router.post("/create", (req, res) => {});

router.get("/edit/:id", (req, res) => {});

router.post("/edit/:id", (req, res) => {});

router.get("/delete/:id", (req, res) => {});

router.post("/delete/:id", (req, res) => {});

module.exports = router;
