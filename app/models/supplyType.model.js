const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
    const SupplyType = sequelize.define("supplyTypes", {
      typeId: {
        type: DataTypes.UUID,
        defaultValue: uuidv4,
        primaryKey: true
      },
      categoryId: {
        type: DataTypes.UUID,
        defaultValue: uuidv4,
        primaryKey: true
      },
      typeName: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
    return SupplyType;
};
