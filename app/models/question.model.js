const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
  const Question = sequelize.define("questions", {
    questionId: {
      type: DataTypes.UUID,
      defaultValue: uuidv4,
      primaryKey: true
    },
    msgQ: {
      type: Sequelize.STRING,
      allowNull: false
    }
  });

  return Question;
};
