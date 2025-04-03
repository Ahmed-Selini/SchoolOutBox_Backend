const commentController = require("../controllers/comment.controller");
const { authJwt } = require("../middleware");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header("Access-Control-Allow-Headers", "Origin, Content-Type, Accept, Authorization");
    next();
  });

  app.post("/api/comments",[authJwt.verifyToken], commentController.createComment);
  app.get("/api/comments",[authJwt.verifyToken], commentController.findAllComment);
  app.get("/api/comments/:commentId",[authJwt.verifyToken], commentController.findOneComment);
  app.put("/api/comments/:commentId",[authJwt.verifyToken], commentController.updateComment);
  app.delete("/api/comments/:commentId",[authJwt.verifyToken], commentController.deleteComment);
};
