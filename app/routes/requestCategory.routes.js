const requestCategoryController = require("../controllers/requestCategory.controller");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/category-request", requestCategoryController.createRequestCategory);
  
  app.get("/api/category-request", requestCategoryController.findAllRequestCategory);
  
  app.get("/api/category-request/:id", requestCategoryController.findOneRequestCategory);
  
  app.put("/api/category-request/:id", requestCategoryController.updateRequestCategory);
  
  app.delete("/api/category-request/:id", requestCategoryController.deleteRequestCategory);
};