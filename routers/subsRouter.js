const router = require("express").Router();
const db = require("../jeddit-fake-db-exemp");
const requireLogin = require("../middleware/requireLogin");

router.get("/list", (req, res) => {
  const id = req.session.userID;
  const user = id ? db.users.get_byId(id) : null;
  res.render("subs/subsList", { subs: db.subs.list(), user });
});

router.get("/show/:id", (req, res) => {
  const subName = req.params.id;
  const sub = db.subs.get_byName(subName);
  const ordering = req.query.ordering || "top";

  if (!sub) {
    return res.status(404).send("Error: Sub not found");
  }

  const sorters = {
    top: (a, b) => b.upvotes - b.downvotes - (a.upvotes - a.downvotes),

    ragebait: (a, b) => b.upvotes + b.downvotes - (a.upvotes + a.downvotes),

    new: (a, b) => b.ts - a.ts,

    old: (a, b) => a.ts - b.ts,
  };

  const articles = db.articles.get_byFilter((a) => a.sub_name === subName, {
    withVotes: true,
    withCreator: true,
    order_by: sorters[ordering],
  });

  if (req.session.userID) {
    articles.forEach((a) => {
      a.currentVote =
        db.articles.get_vote({ article: a.id, voter: req.session.userID })
          ?.vote_value || 0;
    });
  }

  res.render("subs/subjeddit", {
    articles,
    sub,
  });
});

router.get("/create", requireLogin, (req, res) => {
  res.render("subs/createSub");
});

router.post("/create", requireLogin, (req, res) => {
  const user = db.users.get_byId(req.session.userID);
  const newSub = db.subs.create({ name: req.body.subName, creator: user });
  res.redirect(`show/${newSub.name}`);
});

module.exports = router;
