const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
    const CategoryRequest = sequelize.define("categoryRequests", {
      
      categoryId: {
        type: DataTypes.UUID,
        defaultValue: uuidv4,
        primaryKey: true
      },
      categoryName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      categoryType: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
    return CategoryRequest;
  };