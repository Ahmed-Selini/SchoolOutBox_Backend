const db = require("../models");
const config = require("../config/auth.config");
const User = db.user;
const Role = db.roles;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendMail = require("../config/nodeMail.config");

const generateToken = () => crypto.randomBytes(32).toString("hex");

// Inscription
exports.signup = async (req, res) => {
    try {
        const { userName, firstName, lastName, cin, email, phoneNum, password, profileImage, role } = req.body;

        // Vérification des champs obligatoires
        if (!userName || !firstName || !lastName || !cin || !email || !phoneNum || !password) {
            return res.status(400).send({ message: "Tous les champs sont requis." });
        }

        // Vérification du format de l'email
        if (!/\S+@\S+\.\S+/.test(email)) {
            return res.status(400).send({ message: "Email invalide." });
        }

        // Vérification de l'unicité de l'email
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).send({ message: "Email déjà utilisé." });
        }

        // Vérification de la validité du mot de passe
        if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
            return res.status(400).send({ message: "Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre." });
        }

        // Hashage du mot de passe
        const hashedPassword = bcrypt.hashSync(password, 10);

        // Génération du token et du code de vérification
        const verificationToken = generateToken();
        const verificationCode = Math.floor(100000 + Math.random() * 900000);

        // Création de l'utilisateur
        const user = await User.create({
            userName,
            firstName,
            lastName,
            cin,
            email,
            phoneNum,
            password: hashedPassword, // 🔹 On stocke le mot de passe hashé
            profileImage,
            verificationToken,
            verificationCode,
            isVerified: false,
            isActive: true,
        });

        // Attribution du rôle
        let foundRole = await Role.findOne({ where: { roleName: role } });
        if (!foundRole) {
            foundRole = await Role.create({ roleName: role });
        }

        await user.setRoles([foundRole]);

        // Envoi de l'email de vérification
        const verificationLink = `http://localhost:3000/api/auth/verify?token=${verificationToken}&verificationCode=${verificationCode}`;
        const content = `
            <h2>Bienvenue ${userName} !</h2>
            <p>Merci de vous être inscrit. Voici votre code de vérification : <b>${verificationCode}</b></p>
            <p>Vous pouvez aussi cliquer sur ce lien pour vérifier votre email :</p>
            <a href="${verificationLink}">${verificationLink}</a>
        `;

        await sendMail(email, "Vérification de votre compte", content);

        res.send({ message: "Inscription réussie. Vérifiez votre email." });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};


// ✅ Connexion
exports.signin = async (req, res) => {
    try {
        const { userName, password } = req.body;

        if (!userName || !password) {
            return res.status(400).send({ message: "Le nom d'utilisateur et le mot de passe sont requis." });
        }

        const user = await User.findOne({ where: { userName } });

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

        return res.status(200).send({ id: user.userId, userName: user.userName, email: user.email, token });
    } catch (error) {
        return res.status(500).send({ message: error.message });
    }
};

// ✅ Déconnexion
exports.signout = async (req, res) => {
    try {
        req.session = null;
        console.log("Utilisateur déconnecté.");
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

        const resetToken = generateToken();
        const resetTokenExpiry = new Date(Date.now() + 3600000);

        user.resetToken = resetToken;
        user.resetTokenExpiry = resetTokenExpiry;
        await user.save();

        const resetLink = `https://ibdaaacademy.com/app/reset-password?token=${resetToken}`;
        const subject = "Demande de réinitialisation du mot de passe";
        const content = `<h2>Bonjour ${user.userName},</h2><p>Réinitialisez votre mot de passe en cliquant sur <a href="${resetLink}">ce lien</a>.</p>`;

        await sendMail(user.email, subject, content);
        res.status(200).send({ message: "Email de réinitialisation envoyé." });
    } catch (error) {
        res.status(500).send({ message: "Erreur dans le traitement de la demande." });
    }
};
