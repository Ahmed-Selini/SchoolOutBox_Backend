const { FOREIGNKEYS } = require("sequelize/lib/query-types");
const config = require("../config/db.config.js");
const Sequelize = require("sequelize");

const sequelize = new Sequelize(
  config.DB,
  config.USER,
  config.PASSWORD,
  {
    host: config.HOST,
    dialect: config.dialect,
    pool: {
      max: config.pool.max,
      min: config.pool.min,
      acquire: config.pool.acquire,
      idle: config.pool.idle
    }
  }
);

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.user = require("../models/user.model.js")(sequelize, Sequelize);
db.post = require("../models/post.model.js")(sequelize, Sequelize);
db.roles = require("../models/role.model.js")(sequelize, Sequelize);
db.comment = require("../models/comments.model.js")(sequelize, Sequelize);
db.replay = require("../models/replay.model.js")(sequelize, Sequelize);
db.question = require("../models/question.model.js")(sequelize, Sequelize);
db.payment = require("../models/payment.model.js")(sequelize, Sequelize);
db.categoryRequest = require("../models/categoryRequest.model.js")(sequelize, Sequelize);
db.supplyType = require("../models/supplyType.model.js")(sequelize, Sequelize);
db.requestOffer = require("../models/requestOffer.model.js")(sequelize, Sequelize);
db.requestSupplice = require("../models/requestSupplice.model.js")(sequelize, Sequelize);

// Define relations
db.roles.belongsToMany(db.user, { through: "user_roles" });
db.user.belongsToMany(db.roles, { through: "user_roles" });

db.user.hasMany(db.post, { foreignKey: "userId" });
db.post.belongsTo(db.user, { foreignKey: "userId" });

db.post.hasMany(db.comment, { foreignKey: "postId" });
db.comment.belongsTo(db.post, { foreignKey: "postId" });

db.user.hasMany(db.payment, { foreignKey: "userId" });
db.payment.belongsTo(db.user, { foreignKey: "userId" });

db.categoryRequest.hasMany(db.supplyType, { foreignKey: "categoryId" });
db.supplyType.belongsTo(db.categoryRequest, { foreignKey: "categoryId" });

db.user.hasMany(db.requestOffer, { foreignKey: "userId" });
db.requestOffer.belongsTo(db.user, { foreignKey: "userId" });

db.user.hasMany(db.requestSupplice, { foreignKey: "userId" });
db.requestSupplice.belongsTo(db.user, { foreignKey: "userId" });

db.categoryRequest.hasMany(db.requestOffer, { foreignKey: "categoryId" });
db.requestOffer.belongsTo(db.categoryRequest, { foreignKey: "categoryId" });

db.categoryRequest.hasMany(db.requestSupplice, { foreignKey: "categoryId" });
db.requestSupplice.belongsTo(db.categoryRequest, { foreignKey: "categoryId" });

db.user.hasMany(db.question, { foreignKey: "userId" });
db.question.belongsTo(db.user, { foreignKey: "userId" });

db.question.hasMany(db.replay, { foreignKey: "questionId" });
db.replay.belongsTo(db.question, { foreignKey: "questionId" });

db.user.hasMany(db.replay, { foreignKey: "userId" });
db.replay.belongsTo(db.user, { foreignKey: "userId" });

db.user.hasMany(db.comment, { foreignKey: "userId" });
db.comment.belongsTo(db.user, { foreignKey: "userId" });

db.requestOffer.belongsToMany(db.supplyType, { through: "RequestOffer_SupplyTypes", foreignKey: "annonceId", otherKey: "typeId" });
db.supplyType.belongsToMany(db.requestOffer, { through: "RequestOffer_SupplyTypes", foreignKey: "typeId", otherKey: "annonceId" });

db.requestSupplice.belongsToMany(db.supplyType, { through: "RequestSupplice_SupplyTypes", foreignKey: "annonceId", otherKey: "typeId" });
db.supplyType.belongsToMany(db.requestSupplice, { through: "RequestSupplice_SupplyTypes", foreignKey: "typeId", otherKey: "annonceId" });


// Export roles
db.ROLES = ["user", "admin", "association"];

module.exports = db;
