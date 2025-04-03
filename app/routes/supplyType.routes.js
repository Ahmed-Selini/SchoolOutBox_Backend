const SupplyTypeController = require("../controllers/supplyType.controller");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/supply-types", SupplyTypeController.createSupplyType);
  
  app.get("/api/supply-types", SupplyTypeController.findAllSupplyType);
  
  app.get("/api/supply-types/:id", SupplyTypeController.findOneSupplyType);
  
  app.put("/api/supply-types/:id", SupplyTypeController.updateSupplyType);
  
  app.delete("/api/supply-types/:id", SupplyTypeController.deleteSupplyType);
};