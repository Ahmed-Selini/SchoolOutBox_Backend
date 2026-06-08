const requestOfferController = require("../controllers/requestOffer.controller");
const { authJwt } = require("../middleware");
const { upload } = requestOfferController;

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/request-offer", [upload,authJwt.verifyToken],requestOfferController.createRequestOffer);
  
  app.get("/api/request-offer", [authJwt.verifyToken],requestOfferController.findAllRequestOffer);
  
  app.get("/api/request-offer/findOneRequestOffer/:id",requestOfferController.findOneRequestOffer);
  
  app.put("/api/request-offer/:id", [upload,authJwt.verifyToken],requestOfferController.updateRequestOffer);
  
  app.delete("/api/request-offer/:id", [authJwt.verifyToken],requestOfferController.deleteRequestOffer);

  app.get("/api/request-offerByRegion/:region", [authJwt.verifyToken],requestOfferController.findRequestOfferByRegion);

  app.put("/api/request-offer/verify/:id", [authJwt.verifyToken],requestOfferController.updateVerificationStatus);

};