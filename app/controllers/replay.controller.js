const db = require("../models");
const Replay = db.replay;
const Question = db.question;
const User = db.user;

// Créer une nouvelle réponse à une question
exports.createReplay = async (req, res) => {
  try {
    const { msgR, questionId } = req.body;
    const userId = req.userId;

    if (!msgR || !questionId) {
      return res.status(400).send({ message: "Message (msgR) and questionId are required!" });
    }
    if (!userId) {
      return res.status(400).send({ message: "User not authenticated!" });
    }

    const questionExists = await Question.findByPk(questionId);
    if (!questionExists) {
      return res.status(404).send({ message: "Question not found" });
    }

    const replay = await Replay.create({ msgR, questionId, userId });
    res.status(201).send({ message: "Replay created successfully!", replay });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer toutes les réponses avec les utilisateurs associés
exports.findAllReplay = async (req, res) => {
  try {
    const replays = await Replay.findAll({
      include: [
        { model: User, attributes: ["userId", "userName"] },
        { model: Question, attributes: ["questionId", "msgQ"] }
      ]
    });

    if (replays.length === 0) {
      return res.status(404).send({ message: "No replays found." });
    }
    res.status(200).send(replays);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer une seule réponse par ID
exports.findOneReplay = async (req, res) => {
  try {
    const replayId = req.params.id;

    if (!replayId) {
      return res.status(400).send({ message: "Replay ID not provided" });
    }

    const replay = await Replay.findOne({
      where: { replyId: replayId },
      include: [
        { model: User, attributes: ["userId", "userName"] },
        { model: Question, attributes: ["questionId", "msgQ"] }
      ]
    });

    if (!replay) {
      return res.status(404).send({ message: "Replay not found" });
    }

    res.status(200).send(replay);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Modifier une réponse
exports.updateReplay = async (req, res) => {
  try {
    const { msgR } = req.body;
    const replayId = req.params.id;
    const userId = req.userId;

    if (!msgR) {
      return res.status(400).send({ message: "Message (msgR) is required!" });
    }
    if (!replayId) {
      return res.status(400).send({ message: "Replay ID not provided" });
    }

    const replay = await Replay.findOne({ where: { replyId: replayId, userId: userId } });

    if (!replay) {
      return res.status(404).send({ message: "Replay not found or unauthorized" });
    }

    await replay.update({ msgR });
    res.status(200).send({ message: "Replay updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer une réponse
exports.deleteReplay = async (req, res) => {
  try {
    const replayId = req.params.id;
    const userId = req.userId;

    if (!replayId) {
      return res.status(400).send({ message: "Replay ID not provided" });
    }

    const replay = await Replay.findOne({ where: { id: replayId, userId } });

    if (!replay) {
      return res.status(404).send({ message: "Replay not found or unauthorized" });
    }

    await replay.destroy();
    res.status(200).send({ message: "Replay deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
