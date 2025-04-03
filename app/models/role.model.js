const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
  const Role = sequelize.define("roles", {
    roleId: {
      type: DataTypes.UUID,
      defaultValue: uuidv4,
      primaryKey: true
    },
    roleName: {
      type: Sequelize.STRING,
      allowNull: false
    }
  });

  return Role;
};
