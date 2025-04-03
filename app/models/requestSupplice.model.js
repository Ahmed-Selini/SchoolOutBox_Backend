const { DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, Sequelize) => {
  const RequestSupplice = sequelize.define("requestSupplice", {
    annonceId: {
      type: DataTypes.UUID,
      defaultValue: uuidv4,
      primaryKey: true
    },
    description: {
      type: Sequelize.STRING,
      allowNull: false
    },
    nameFourniture: {
      type: Sequelize.STRING,
      allowNull: false
    },
    categorie: {
      type: Sequelize.STRING,
      allowNull: false
    },
    region: {
      type: Sequelize.STRING,
      allowNull: false
    },
    trandate: {
      type: Sequelize.STRING,
      allowNull: true
    },
    arrivaldate: {
      type: Sequelize.STRING,
      allowNull: true
    },
    isValid: {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    }
  });

  return RequestSupplice;
};
