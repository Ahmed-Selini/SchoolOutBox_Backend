const db = require("../models");
const config = require("../config/auth.config");
const User = db.user;
const Role = db.roles;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendMail = require("../config/nodeMail.config");
const { Op } = require('sequelize');

const generateToken = () => crypto.randomBytes(32).toString("hex");

// Inscription
exports.signup = async (req, res) => {
    try {
        const {
            userName,
            firstName,
            lastName,
            cin,
            email,
            phoneNum,
            password,
            role = "user" // Valeur par défaut si non fournie
        } = req.body;

        // Vérification des champs requis
        if (![userName, firstName, lastName, cin, email, phoneNum, password].every(Boolean)) {
            return res.status(400).send({ message: "Tous les champs sont requis." });
        }

        // Format email
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).send({ message: "Email invalide." });
        }

        // Email déjà utilisé ?
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).send({ message: "Email déjà utilisé." });
        }

        // Mot de passe sécurisé ?
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).send({
                message: "Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre."
            });
        }

        // Hash du mot de passe
        const hashedPassword = bcrypt.hashSync(password, 10);

        // Token et code
        const verificationToken = generateToken();
        const verificationCode = Math.floor(100000 + Math.random() * 900000);

        const profileImagePath = req.file ? req.file.path : 'Images/1746289831696.png';


        // Création utilisateur
        const user = await User.create({
            userName,
            firstName,
            lastName,
            cin,
            email,
            phoneNum,
            password: hashedPassword,
            profileImage : profileImagePath,
            verificationToken,
            verificationCode,
            isVerified: false,
            isActive: true
        });

        // Attribution rôle
        const foundRole = await Role.findOrCreate({
            where: { roleName: role },
            defaults: { roleName: role }
        });
        await user.setRoles([foundRole[0]]);

        // Email vérification
        const verificationLink = `http://localhost:4200/verif-email?token=${verificationToken}&verificationCode=${verificationCode}`;
        const content = `
            <h2>Bienvenue ${userName} !</h2>
            <p>Merci de vous être inscrit. Voici votre code de vérification : <b>${verificationCode}</b></p>
            <p>Vous pouvez aussi cliquer sur ce lien pour vérifier votre email :</p>
            <a href="${verificationLink}">${verificationLink}</a>
        `;

        await sendMail(email, "Vérification de votre compte", content);

        res.send({ message: "Inscription réussie. Vérifiez votre email." });

    } catch (error) {
        console.error("Erreur inscription :", error);
        res.status(500).send({ message: "Une erreur est survenue lors de l'inscription." });
    }
};



// ✅ Connexion
exports.signin = async (req, res) => {
    try {
        const { userName, password } = req.body;

        if (!userName || !password) {
            return res.status(400).send({ message: "Le nom d'utilisateur et le mot de passe sont requis." });
        }

        const user = await User.findOne({
            where: { userName },
            include: [{
                model: Role,
                as: "roles", // Nom de l'association, adapte-le si nécessaire
                attributes: ['roleName'],
                through: { attributes: [] } // pour ignorer les champs de la table d'association
            }]
        });

        if (!user) {
            return res.status(404).send({ message: "Utilisateur non trouvé." });
        }

        if (!user.isActive) {
            return res.status(403).send({ message: "Votre compte est désactivé." });
        }

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) {
            return res.status(401).send({ message: "Mot de passe invalide !" });
        }

        if (!user.isVerified) {
            return res.status(401).send({ message: "Veuillez vérifier votre email." });
        }

        const token = jwt.sign({ id: user.userId }, config.secret, { expiresIn: 86400 });

        req.session.token = token;

        // Récupérer les noms des rôles
        const roleNames = user.roles.map(role => role.roleName);

        return res.status(200).send({
            id: user.userId,
            userName: user.userName,
            email: user.email,
            profileImage: user.profileImage, // ajout de l'image de profil
            roles: roleNames,
            token
        });
    } catch (error) {
        console.error(error);
        return res.status(500).send({ message: "Erreur serveur." });
    }
};


// ✅ Déconnexion
exports.signout = async (req, res) => {
    try {
        req.session = null;
        res.status(200).send({ message: "Déconnecté avec succès !" });
    } catch (err) {
        res.status(500).send({ message: "Erreur lors de la déconnexion." });
    }
};

// ✅ Vérification de l'email
exports.verifyEmail = async (req, res) => {
    try {
        const { token, verificationCode } = req.query;

        const user = await User.findOne({ where: { verificationToken: token } });

        if (!user) {
            return res.status(400).send({ message: "Token invalide ou expiré." });
        }

        if (user.isVerified) {
            return res.status(400).send({ message: "Email déjà vérifié." });
        }

        if (user.verificationCode.toString() !== verificationCode.toString()) {
            return res.status(400).send({ message: "Code de vérification incorrect." });
        }

        user.isVerified = true;
        user.verificationToken = null;
        user.verificationCode = null;
        await user.save();

        res.send({ message: "Email vérifié avec succès." });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

// ✅ Demande de réinitialisation du mot de passe
exports.requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).send({ message: "Email non trouvé." });
        }

        if (!user.isActive) {
            return res.status(403).send({ message: "Votre compte est désactivé." });
        }

        const resetToken = generateToken(); // nom correct ici
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1h

        user.resetToken = resetToken;
        user.resetTokenExpiry = resetTokenExpiry;
        await user.save();

        const resetLink = `http://localhost:4200/resetPassword?token=${resetToken}`;
        const subject = "Demande de réinitialisation du mot de passe";
        const content = `<h2>Bonjour ${user.userName},</h2><p>Réinitialisez votre mot de passe en cliquant sur <a href="${resetLink}">ce lien</a>.</p>`;

        await sendMail(user.email, subject, content);
        res.status(200).send({ message: "Email de réinitialisation envoyé." });
    } catch (error) {
        console.error("Erreur serveur:", error); // aide au debug
        res.status(500).send({ message: "Erreur dans le traitement de la demande." });
    }
};

// ✅ Réinitialisation du mot de passe
exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).send({ message: "Email or password is missing." });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    await user.save();

    res.status(200).send({ message: "Password has been successfully reset." });

  } catch (error) {
    console.error("Error in resetPassword:", error);
    res.status(500).send({ message: "An error occurred while resetting the password." });
  }
};
