const controller = require("../controllers/payment.controller");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/payments", controller.create);
  
  app.get("/api/payments", controller.findAll);
  
  app.get("/api/payments/:id", controller.findOne);
  
  app.put("/api/payments/:id", controller.update);
  
  app.delete("/api/payments/:id", controller.delete);
};