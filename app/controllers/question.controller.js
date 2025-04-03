const db = require("../models");
const Question = db.question;
const User = db.user;
const Replay = db.replay;

// Créer une nouvelle question
exports.createQuestion = async (req, res) => {
  try {
    const { msgQ } = req.body;
    const userId = req.userId; 

    if (!msgQ) {
      return res.status(400).send({ message: "Message (msgQ) is required!" });
    }
    if (!userId) {
      return res.status(400).send({ message: "User not authenticated!" });
    }

    const question = await Question.create({ msgQ, userId });
    res.status(201).send({ message: "Question created successfully!", question });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer toutes les questions avec l'utilisateur qui l'a posée et ses réponses
exports.findAllQuestion = async (req, res) => {
  try {
    const questions = await Question.findAll({
      include: [
        { model: User, attributes: ["userId", "userName"] },
        { model: Replay, attributes: ["replyId", "msgR"], include: [{ model: User, attributes: ["userId", "userName"] }] }
      ]
    });

    if (questions.length === 0) {
      return res.status(404).send({ message: "No questions found." });
    }
    res.status(200).send(questions);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer une question par ID avec les réponses associées
exports.findOneQuestion = async (req, res) => {
  try {
    const questionId = req.params.id;
    if (!questionId) {
      return res.status(400).send({ message: "Question ID not provided" });
    }

    const question = await Question.findByPk(questionId, {
      include: [
        { model: User, attributes: ["UserId", "userName"] },
        { model: Replay, attributes: ["replyId", "msgR"], include: [{ model: User, attributes: ["userId", "userName"] }] }
      ]
    });

    if (!question) {
      return res.status(404).send({ message: "Question not found" });
    }
    res.status(200).send(question);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier une question
exports.updateQuestion = async (req, res) => {
  try {
    const { msgQ } = req.body;
    const questionId = req.params.id;
    const userId = req.userId; 

    if (!msgQ) {
      return res.status(400).send({ message: "Message (msgQ) is required!" });
    }
    if (!questionId) {
      return res.status(400).send({ message: "Question ID not provided" });
    }

    const question = await Question.findOne({ where: { questionId: questionId, userId:userId } });

    if (!question) {
      return res.status(404).send({ message: "Question not found or unauthorized" });
    }

    await question.update({ msgQ });
    res.status(200).send({ message: "Question updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer une question
exports.deleteQuestion = async (req, res) => {
  try {
    const questionId = req.params.id;
    const userId = req.userId;

    if (!questionId) {
      return res.status(400).send({ message: "Question ID not provided" });
    }

    const question = await Question.findOne({ where: { id: questionId, userId } });

    if (!question) {
      return res.status(404).send({ message: "Question not found or unauthorized" });
    }

    await question.destroy();
    res.status(200).send({ message: "Question deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
