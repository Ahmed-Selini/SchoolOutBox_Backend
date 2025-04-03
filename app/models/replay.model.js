const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
  const Replay = sequelize.define("replays", {
    replyId: {
      type: DataTypes.UUID,
      defaultValue: uuidv4,
      primaryKey: true
    },
    msgR: {
      type: Sequelize.STRING,
      allowNull: false
    }
  });

  return Replay;
};
