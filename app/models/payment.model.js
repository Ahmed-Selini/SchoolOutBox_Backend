module.exports = (sequelize, Sequelize) => {
    const Payment = sequelize.define("payments", {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true
      },
      currency: {
        type: Sequelize.STRING,
        allowNull: false
      },
      cvv: {
        type: Sequelize.STRING,
        allowNull: false
      },
      typePayment: {
        type: Sequelize.STRING,
        allowNull: false
      },
      cardHolderName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      datePayment: {
        type: Sequelize.DATE,
        allowNull: false
      },
      region: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
    return Payment;
  };