const RoleController = require("../controllers/role.controller");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/roles", RoleController.createRole);
  
  app.get("/api/roles", RoleController.findAllRole);
  
  app.get("/api/roles/:id", RoleController.findOneRole);
  
  app.put("/api/roles/:id", RoleController.updateRole);
  
  app.delete("/api/roles/:id", RoleController.deleteRole);
};