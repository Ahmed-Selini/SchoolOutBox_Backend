require('dotenv').config();
const nodemailer = require("nodemailer");

const sendMail = async (email, mailSubject, content) => {
    try {
        // Configuration du transporteur avec les informations d'authentification
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_ADDRESS,  // L'email depuis lequel vous envoyez
                pass: process.env.EMAIL_PASSWORD,  // Le mot de passe de cet email
            },
        });

        // Options du mail à envoyer
        const mailOptions = {
            from: process.env.EMAIL_ADDRESS,  // Adresse email d'expédition
            to: email,  // L'email du destinataire
            subject: mailSubject,  // Sujet du mail
            html: content,  // Corps du mail en HTML
        };

        // Envoi de l'email en utilisant le transporteur
        const info = await transporter.sendMail(mailOptions);
        console.log("Message envoyé avec succès!", info.response);

    } catch (error) {
        console.log("Erreur lors de l'envoi du message:", error);
    }
};

module.exports = sendMail;
