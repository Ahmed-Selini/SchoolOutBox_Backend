const jwt = require("jsonwebtoken");
const config = require("../config/auth.config.js");
const db = require("../models");
const User = db.user;
const Role = db.roles;

verifyToken = (req, res, next) => {
  let token = req.headers["x-access-token"];
  console.log("Received token:", token);

  if (!token) {
    return res.status(403).send({ message: "No token provided!" });
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "Unauthorized!" });
    }
    req.userId = decoded.id;
    next();
  });
};

const checkRole = (rolesAllowed) => {
  return async (req, res, next) => {
    try {
      const user = await User.findByPk(req.userId, { include: Role });
      if (!user) {
        return res.status(404).send({ message: "User not found!" });
      }

      const userRoles = user.roles.map((r) => r.roleName);
      if (userRoles.some((role) => rolesAllowed.includes(role))) {
        return next();
      }

      return res.status(403).send({ message: `Required role: ${rolesAllowed.join(" or ")}` });
    } catch (error) {
      return res.status(500).send({ message: "Unable to validate role!" });
    }
  };
};

const authJwt = {
  verifyToken,
  isAdmin: checkRole(["admin"]),
  isAssociation: checkRole(["association"]),
  isUser: checkRole(["user"]),
  isAssociationOrAdmin: checkRole(["admin", "association"]),
  isUserOrAdmin: checkRole(["admin", "user"]),
  isUserOrAssociation: checkRole(["user", "association"]),
  isUserOrAssociationOrAdmin: checkRole(["admin", "association", "user"]),
};

module.exports = authJwt;
