const db = require("../models");
const Post = db.post;
const User = db.user;

// Créer un nouveau post
exports.createPost = async (req, res) => {
  try {
    const { title, content, postType } = req.body;

    if (!title || !content || !postType) {
      return res.status(400).send({ message: "All fields (title, content, postType) are required!" });
    }

    const userId = req.userId;
    if (!userId) {
      return res.status(400).send({ message: "User Id must provide!" });
    }

    const post = await Post.create({
      title,
      content,
      postType,
      userId,
    });

    res.status(201).send({ message: "Post created successfully!", post });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer tous les posts
exports.findAllPost = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [{
        model: User,
        attributes: ['userName', 'profileImage']
      }]
    });

    if (posts.length === 0) {
      return res.status(404).send({ message: "No posts found." });
    }

    res.status(200).send(posts);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer un post par ID
exports.findOnePost = async (req, res) => {
  try {
    const post_id = req.params.id;
    if (!post_id) {
      return res.status(404).send({ message: "Post ID not Provied" });
    }

    const post = await Post.findByPk(post_id);
    if (!post) {
      return res.status(404).send({ message: "Post not found" });
    }
    res.status(200).send(post);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier un post
exports.updatePost = async (req, res) => {
  try {
    const { title, content, postType } = req.body;

    if (!title || !content || !postType) {
      return res.status(400).send({ message: "All fields (title, content, postDate, postType) are required!" });
    }

    const post_id = req.params.id;
    if (!post_id) {
      return res.status(404).send({ message: "Post ID not Provied" });
    }

    const [updated] = await Post.update(req.body, {
      where: { postId: post_id }
    });
    if (!updated) {
      return res.status(404).send({ message: "Post not found" });
    }
    res.status(200).send({ message: "Post updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer un post
exports.deletePost = async (req, res) => {
  try {
    const post_id = req.params.id;

    if (!post_id) {
      return res.status(404).send({ message: "Post ID not Provied" });
    }

    const deleted = await Post.destroy({
      where: { postId: post_id }
    });
    if (!deleted) {
      return res.status(404).send({ message: "Post not found" });
    }
    res.status(200).send({ message: "Post deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
