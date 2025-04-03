const db = require("../models");
const Comment = db.comment;
const Post = db.post;
const User = db.user;

// Créer un nouveau commentaire
exports.createComment = async (req, res) => {
  try {
    const { postId, commentContent } = req.body;

    if (!postId || !commentContent) {
      return res.status(400).send({ message: "postId and commentContent are required" });
    }

    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).send({ message: "Post not found" });
    }

    const userId = req.userId; 
    if (!userId) {
      return res.status(401).send({ message: "Unauthorized: User ID is required" });
    }

    const comment = await Comment.create({
      postId,
      commentContent,
      userId,  
      commentDate: new Date()
    });

    res.status(201).send({ message: "Comment created successfully!", comment });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer tous les commentaires
exports.findAllComment = async (req, res) => {
  try {
    const comments = await Comment.findAll({
      include: [
        { model: User, attributes: ['userId', 'userName'] }, 
        { model: Post, attributes: ['postId', 'title'] }  
      ]
    });

    if (!comments.length) {
      return res.status(404).send({ message: "No comments found" });
    }
    res.status(200).send(comments);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer un commentaire par ID
exports.findOneComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    if (!commentId) {
      return res.status(400).send({ message: "commentId is required" });
    }

    const comment = await Comment.findByPk(commentId, {
      include: [
        { model: User, attributes: ['userId', 'userName'] },  
        { model: Post, attributes: ['postId', 'title'] }  
      ]
    });

    if (!comment) return res.status(404).send({ message: "Comment not found" });

    res.status(200).send(comment);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier un commentaire
exports.updateComment = async (req, res) => {
  try {
    const { commentContent } = req.body;
    if (!commentContent) {
      return res.status(400).send({ message: "commentContent is required" });
    }

    const { commentId } = req.params;
    if (!commentId) {
      return res.status(400).send({ message: "Comment ID is required" });
    }

    const updated = await Comment.update(
      { commentContent },
      { where: { commentId, userId: req.userId } } 
    );

    if (!updated[0]) return res.status(404).send({ message: "Comment not found or unauthorized" });

    res.status(200).send({ message: "Comment updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer un commentaire
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    if (!commentId) {
      return res.status(400).send({ message: "commentId is required" });
    }

    const deleted = await Comment.destroy({
      where: { commentId, userId: req.userId } // Correction ici
    });

    if (!deleted) return res.status(404).send({ message: "Comment not found or unauthorized" });

    res.status(200).send({ message: "Comment deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
