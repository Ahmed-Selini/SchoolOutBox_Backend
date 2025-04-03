const { authJwt } = require("../middleware");
const userController = require("../controllers/user.controller");
const upload = require("../middleware/upload.middleware");


module.exports = function (app) {
  // 📌 Gérer les en-têtes CORS
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Headers", "Origin, Content-Type, Accept");
    next();
  });

  // 📌 Créer un utilisateur 
  app.post("/api/users", upload.single("profileImage"), userController.createUser);

  // 📌 Récupérer tous les utilisateurs (réservé aux admins)
  app.get("/api/users", [authJwt.verifyToken, authJwt.isAdmin], userController.findAllUser);

  // 📌 Récupérer un utilisateur par ID (tout utilisateur peut voir son propre profil)
  app.get("/api/users/:id", [authJwt.verifyToken, authJwt.isUserOrAssociationOrAdmin], userController.findOneUser);

  // 📌 Modifier un utilisateur (l'utilisateur ne peut modifier que son propre compte ou un admin peut le faire)
  app.put(
    "/api/users/:id", [authJwt.verifyToken, authJwt.isUserOrAssociationOrAdmin, upload.single("profileImage")], userController.updateUser);

  // 📌 Supprimer un utilisateur (seul l'utilisateur lui-même ou un admin peut supprimer un compte)
  app.delete("/api/users/:id", [authJwt.verifyToken, authJwt.isUserOrAssociationOrAdmin], userController.deleteUser);

  // 📌 Bloquer/Débloquer un utilisateur (réservé aux admins)
  app.put("/api/users/block/:id", [authJwt.verifyToken, authJwt.isAdmin], userController.toggleBlock);

  app.put("/api/users/updateUserImage/:id", userController.upload, userController.updateUserImage)
};
