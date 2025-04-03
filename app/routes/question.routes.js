const questionController = require("../controllers/question.controller");
const { authJwt } = require("../middleware");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/questions",[authJwt.verifyToken], questionController.createQuestion);
  
  app.get("/api/questions",[authJwt.verifyToken], questionController.findAllQuestion);
  
  app.get("/api/questions/:id",[authJwt.verifyToken], questionController.findOneQuestion);
  
  app.put("/api/questions/:id",[authJwt.verifyToken], questionController.updateQuestion);
  
  app.delete("/api/questions/:id",[authJwt.verifyToken], questionController.deleteQuestion);
};