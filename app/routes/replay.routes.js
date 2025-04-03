const replycontroller = require("../controllers/replay.controller");
const { authJwt } = require("../middleware");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/replays", [authJwt.verifyToken],replycontroller.createReplay);
  
  app.get("/api/replays", [authJwt.verifyToken],replycontroller.findAllReplay);
  
  app.get("/api/replays/:id", [authJwt.verifyToken],replycontroller.findOneReplay);
  
  app.put("/api/replays/:id", [authJwt.verifyToken],replycontroller.updateReplay);
  
  app.delete("/api/replays/:id", [authJwt.verifyToken],replycontroller.deleteReplay);
};