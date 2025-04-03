const db = require("../models");
const Payment = db.payment;

// Créer un nouveau paiement
exports.create = async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    res.status(201).send({ message: "Payment created successfully!", payment });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer tous les paiements
exports.findAll = async (req, res) => {
  try {
    const payments = await Payment.findAll();
    res.status(200).send(payments);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer un paiement par ID
exports.findOne = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).send({ message: "Payment not found" });
    res.status(200).send(payment);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier un paiement
exports.update = async (req, res) => {
  try {
    const [updated] = await Payment.update(req.body, { 
      where: { id: req.params.id } 
    });
    if (!updated) return res.status(404).send({ message: "Payment not found" });
    res.status(200).send({ message: "Payment updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer un paiement
exports.delete = async (req, res) => {
  try {
    const deleted = await Payment.destroy({ 
      where: { id: req.params.id } 
    });
    if (!deleted) return res.status(404).send({ message: "Payment not found" });
    res.status(200).send({ message: "Payment deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};