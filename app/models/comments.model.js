const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
  const Comment = sequelize.define("comments", {
    commentId: {
      type: DataTypes.UUID,
      defaultValue: uuidv4,
      primaryKey: true
    },
    commentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW  
    },
    commentContent: {
      type: Sequelize.TEXT,
      allowNull: true
    }
  });

  return Comment;
};
