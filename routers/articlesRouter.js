const router = require("express").Router();
const db = require("../jeddit-fake-db-exemp");
const requireLogin = require("../middleware/requireLogin");

router.get("/show/:id", (req, res) => {
  const articleID = req.params.id;
  const ordering = req.query.ordering;

  const article = db.articles.get_byId(articleID, {
    withComments: true,
    withCreator: true,
    withVotes: true,
    ...(req.session.userID && { withCurrentVote: req.session.userID }),
  });

  if (!article) {
    return res.status(404).send("Error: Article not found");
  }

  const sorters = {
    top: (a, b) => b.upvotes - b.downvotes - (a.upvotes - a.downvotes),

    ragebait: (a, b) => b.upvotes + b.downvotes - (a.upvotes + a.downvotes),

    new: (a, b) => b.ts - a.ts,

    old: (a, b) => a.ts - b.ts,
  };

  article.comments = db.comments.get_byFilter(
    (c) => c.article_id === articleID,
    {
      withVotes: true,
      withCreator: true,
      ...(req.session.userID && { withCurrentVote: req.session.userID }),
      order_by: sorters[ordering],
    },
  );

  article.isImage = /\.(jpg|jpeg|png|gif)$/i.test(article.link);

  res.render("articles/article", { article });
});

router.get("/create", requireLogin, (req, res) => {
  const subName = req.query.subName;
  const sub = db.subs.get_byName(subName);
  res.render("articles/createArticle", { sub });
});

router.post("/create", requireLogin, (req, res) => {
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

router.get("/edit/:id", requireLogin, (req, res) => {
  const article = db.articles.get_byId(req.params.id);
  const userID = req.session.userID;

  if (userID !== article.creator_id) {
    res.redirect(`/articles/show/${article.id}`);
  } else {
    res.render("articles/editArticle", { article });
  }
});

router.post("/edit/:id", requireLogin, (req, res) => {
  const { title, link, content } = req.body;
  const id = req.params.id;

  db.articles.update({ id, title, link, text: content });
  res.redirect(`/articles/show/${id}`);
});

router.get("/delete/:id", requireLogin, (req, res) => {
  const article = db.articles.get_byId(req.params.id);
  const userID = req.session.userID;

  if (userID !== article.creator_id) {
    res.redirect(`/articles/show/${article.id}`);
  } else {
    res.render("articles/deleteArticle", { article });
  }
});

router.post("/delete/:id", requireLogin, (req, res) => {
  const id = req.params.id;
  const article = db.articles.get_byId(id);

  db.articles.delete(id);
  res.redirect(`/subs/show/${article.sub_name}`);
});

router.post("/vote/:id/:votevalue", requireLogin, (req, res) => {
  const articleID = req.params.id;
  const voteValue = Number(req.params.votevalue);
  const userID = req.session.userID;

  if (![1, -1].includes(voteValue)) {
    res.status(400).send("Invalid Vote");
  }

  const existingVote = db.articles.get_vote({
    article: articleID,
    voter: userID,
  });

  if (existingVote && existingVote.vote_value === voteValue) {
    db.articles.remove_vote({ article: articleID, voter: userID });
  } else {
    db.articles.set_vote({
      article: articleID,
      voter: userID,
      vote_value: voteValue,
    });
  }

  res.redirect(req.get("Referrer") || "/");
});

module.exports = router;
