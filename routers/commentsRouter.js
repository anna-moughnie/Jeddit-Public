const router = require("express").Router();
const db = require("../jeddit-fake-db-exemp");

router.get("/show/:id", (req, res) => {
  const commentID = req.params.id;
  const comment = db.comments.get_byId(commentID, {
    withCreator: true,
    withVotes: true,
    withCurrentVote: req.session.userID,
    ...(req.session.userID && { withCurrentVote: req.session.userID }),
  });
  const author = db.users.get_byId(comment.creator_id);
  const article = db.articles.get_byId(comment.article_id);

  res.render("comments/comment", { c: comment, author, article });
});

router.post("/create", (req, res) => {
  const { commentText, articleID } = req.body;
  const article = db.articles.get_byId(articleID);
  const creator = db.users.get_byId(req.session.userID);
  const ts = Date.now();

  const newComment = db.comments.create({
    creator,
    text: commentText,
    article,
    ts,
  });
  res.redirect(`/comments/show/${newComment.id}`);
});

router.get("/edit/:id", (req, res) => {
  const commentID = req.params.id;
  const comment = db.comments.get_byId(commentID);
  res.render("comments/editComment", { comment });
});

router.post("/edit/:id", (req, res) => {
  const commentID = req.params.id;
  const text = req.body.commentText;

  db.comments.update({ id: commentID, text });
  res.redirect(`/comments/show/${commentID}`);
});

router.get("/delete/:id", (req, res) => {
  const comment = db.comments.get_byId(req.params.id);
  res.render("comments/deleteComment", { comment });
});

router.post("/delete/:id", (req, res) => {
  const comment = db.comments.get_byId(req.params.id);
  const article = db.articles.get_byId(comment.article_id);
  db.comments.delete(req.params.id);
  res.redirect(`/articles/show/${article.id}`);
});

// router.post("vote/:id/:votevalue", (req, res) => {
//   const id = req.params.id;
//   const article = db.articles.get_byId(id);

//   db.articles.delete(id);
//   res.redirect(`/subs/show/${article.sub_name}`);
// });

router.post("/vote/:id/:votevalue", (req, res) => {
  const commentID = req.params.id;
  const voteValue = Number(req.params.votevalue);
  const userID = req.session.userID;

  if (![1, -1].includes(voteValue)) {
    res.status(400).send("Invalid Vote");
  }

  const existingVote = db.comments.get_vote({
    comment: commentID,
    voter: userID,
  });

  if (existingVote && existingVote.vote_value === voteValue) {
    db.comments.remove_vote({ comment: commentID, voter: userID });
  } else {
    db.comments.set_vote({
      comment: commentID,
      voter: userID,
      vote_value: voteValue,
    });
  }

  res.redirect(req.get("Referrer") || "/");
});

module.exports = router;
