const requestSuppliceController = require("../controllers/requestSupplice.controller");
const { authJwt } = require("../middleware");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/request-supplice", [authJwt.verifyToken],requestSuppliceController.createRequestSupplice);
  
  app.get("/api/request-supplice", [authJwt.verifyToken],requestSuppliceController.findAllRequestSupplice);
  
  app.get("/api/request-supplice/:id", [authJwt.verifyToken],requestSuppliceController.findOneRequestSupplice);
  
  app.put("/api/request-supplice/:id", [authJwt.verifyToken],requestSuppliceController.updateRequestSupplice);
  
  app.delete("/api/request-supplice/:id", [authJwt.verifyToken],requestSuppliceController.deleteRequestSupplice);

  app.get("/api/request-suppliceByRegion/:region", [authJwt.verifyToken],requestSuppliceController.findRequestSuppliceByRegion);

  app.put("/api/request-supplice/verify/:id", [authJwt.verifyToken],requestSuppliceController.verifyRequestSupplice);
};