const db = require("../models");
const User = db.user;
const Role = db.roles
const bcrypt = require("bcryptjs");
const sendEmail = require("../config/nodeMail.config");

// image Upload
const multer = require("multer");
const path = require("path");

// CREATE USER
exports.createUser = async (req, res) => {
  try {
    const { userName, firstName, lastName, cin, email, phoneNum, password } = req.body;

    if (!firstName || !lastName || !cin || !email || !phoneNum || !userName || !password) {
      return res.status(400).send({ message: "Tous les champs obligatoires doivent être remplis." });
    }


    const profileImage = req.file ? req.file.path : null;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      userName,
      firstName,
      lastName,
      cin,
      email,
      phoneNum,
      password: hashedPassword,
      profileImage
    });

    res.status(201).send({ message: "Utilisateur créé avec succès !", user });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// UPDATE USER
exports.updateUser = async (req, res) => {
  try {
    const { userName, firstName, lastName, cin, email, phoneNum, password, role } = req.body;

    if (!firstName || !lastName || !cin || !email || !phoneNum || !userName || !password || !role) {
      return res.status(400).send({ message: "All required fields must be filled." });
    }

    const user_id = req.params.id;
    const user = await User.findOne({ where: { userId: user_id } });

    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }

    // 🧠 Vérifie si le mot de passe est déjà hashé
    let finalPassword = password;
    const bcryptRegex = /^\$2[aby]\$.{56}$/;

    if (!bcryptRegex.test(password)) {
      // si ce n’est PAS un hash bcrypt => on hash
      finalPassword = await bcrypt.hash(password, 10);
    }

    const updatedData = {
      userName,
      firstName,
      lastName,
      cin,
      email,
      phoneNum,
      password: finalPassword,
    };

    if (req.file) {
      updatedData.profileImage = req.file.path;
    }

    await User.update(updatedData, { where: { userId: user_id } });

    // 🔁 Update role association
    const roleData = await Role.findOne({ where: { roleName: role } });

    if (!roleData) {
      return res.status(400).send({ message: "Role not found" });
    }

    await user.setRoles([roleData.roleId]);

    // ✅ Email confirmation
    await sendEmail(
      user.email,
      "Account Update",
      `Hello ${user.firstName},\n\nYour account has been successfully updated.`
    );

    res.status(200).send({
      message: "User successfully updated! A confirmation email has been sent.",
    });

  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};



// Bloquer/Débloquer un utilisateur
exports.toggleBlock = async (req, res) => {
  try {
    const user_id = req.params.id;
    const user = await User.findOne({ where: { userId: user_id } });
    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }
    user.isActive = !user.isActive;
    await user.save();
    sendEmail(user.email, `Votre compte a été ${user.isActive ? "activé" : "bloqué"}.`);
    res.status(200).send({ message: `User ${user.isActive ? "activated" : "blocked"} successfully!` });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer un utilisateur
exports.deleteUser = async (req, res) => {
  try {
    const user_id = req.params.id;
    const user = await User.findOne({ where: { userId: user_id } });
    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }

    await User.destroy({ where: { userId: user_id } });
    res.status(200).send({ message: "User deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer tous les utilisateurs (réservé aux admins)
exports.findAllUser = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{
        model: db.roles
      }]
    });
    res.status(200).send(users);
  } catch (error) {
    console.log(error.message)
    res.status(500).send({ message: error.message });
  }
};

// Récupérer un utilisateur par userId
exports.findOneUser = async (req, res) => {
  try {
    const user_id = req.params.id;
    const user = await User.findOne({
      where: { userId: user_id },
      include: [{
        model: db.roles
      }]
    });
    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }


    const role = user.roles.map(u => {

      return u.roleName;

    });

    res.status(200).send({ user: user, role: role });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


exports.updateUserImage = async (req, res) => {
  try {
    const userId = req.params.id;

    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded." });
    }

    const filePath = req.file.path;

    console.log(filePath)


    // Update user's photo path in the database
    const updatedUser = await User.update(
      { profileImage: filePath },
      { where: { userId: userId } }
    );

    if (updatedUser[0] === 0) {
      return res
        .status(404)
        .send({ message: "User not found or photo was not updated." });
    }

    res.status(200).send({ message: "User photo updated successfully." });
  } catch (error) {
    console.error("Error updating user photo:", error);
    res
      .status(500)
      .send({ message: "An error occurred while updating user photo." });
  }
};


storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "Images");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

exports.upload = multer({
  storage: storage,
  limits: { fileSize: "1000000" },
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|gif|webp/;
    const mimeType = fileTypes.test(file.mimetype);
    const extname = fileTypes.test(path.extname(file.originalname));

    if (mimeType && extname) {
      return cb(null, true);
    }
    cb("Give proper files formate to upload");
  },
}).single("profileImage");