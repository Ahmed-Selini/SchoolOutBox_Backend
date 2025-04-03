const postController = require("../controllers/post.controller");
const { authJwt } = require("../middleware");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/posts",[authJwt.verifyToken], postController.createPost);
  
  app.get("/api/posts",[authJwt.verifyToken], postController.findAllPost);
  
  app.get("/api/posts/:id",[authJwt.verifyToken], postController.findOnePost);
  
  app.put("/api/posts/:id",[authJwt.verifyToken], postController.updatePost);
  
  app.delete("/api/posts/:id",[authJwt.verifyToken], postController.deletePost);
};