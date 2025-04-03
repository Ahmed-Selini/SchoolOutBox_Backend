const db = require("../models");
const RequestOffer = db.requestOffer;
const CategoryRequest = db.categoryRequest;
const User = db.user

// Créer une demande d'offre
exports.createRequestOffer = async (req, res) => {
  try {
    const { description, nameFourniture, categorie, region, trandate, arrivaldate, image } = req.body;

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    if (!description || !nameFourniture || !categorie || !region || !trandate || !arrivaldate || !image) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    if (new Date(trandate) > new Date(arrivaldate)) {
      return res.status(400).send({ message: "Transaction date cannot be later than arrival date." });
    }

    const category = await CategoryRequest.findOne({ where: { categoryName: categorie } });
    if (!category) {
      return res.status(404).send({ message: `Category '${categorie}' not found.` });
    }

    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const request = await RequestOffer.create({
      description,
      nameFourniture,
      categorie,
      region,
      trandate,
      arrivaldate,
      userId: req.userId,
      categoryId: category.categoryId,
      image,
    });

    res.status(201).send({ message: "RequestOffer created successfully!", request });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer toutes les demandes d'offre
exports.findAllRequestOffer = async (req, res) => {
  try {
    const requests = await RequestOffer.findAll();
    if (requests.length === 0) {
      return res.status(404).send({ message: "No request offers found." });
    }
    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer une demande d'offre par ID
exports.findOneRequestOffer = async (req, res) => {
  try {
    const requestOffer_Id=req.params.id;
    if (!requestOffer_Id) {
      return res.status(404).send({ message: "AnnonceId is required" });
    }

    const request = await RequestOffer.findByPk(requestOffer_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestOffer not found" });
    }
    res.status(200).send(request);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier une demande d'offre
exports.updateRequestOffer = async (req, res) => {
  try {
    const { description, nameFourniture, categorie, region, trandate, arrivaldate, image } = req.body;
    const requestOffer_Id = req.params.id;

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    if (!description || !nameFourniture || !categorie || !region || !trandate || !arrivaldate || !image) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    if (new Date(trandate) > new Date(arrivaldate)) {
      return res.status(400).send({ message: "Transaction date cannot be later than arrival date." });
    }

    const request = await RequestOffer.findByPk(requestOffer_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestOffer not found." });
    }

    if (request.userId !== req.userId) {
      return res.status(403).send({ message: "Forbidden! You can only update your own request." });
    }

    const category = await CategoryRequest.findOne({ where: { categoryName: categorie } });
    if (!category) {
      return res.status(404).send({ message: `Category '${categorie}' not found.` });
    }

    await RequestOffer.update(
      {
        description,
        nameFourniture,
        categorie,
        region,
        trandate,
        arrivaldate,
        categoryId: category.categoryId,
        image,
      },
      { where: { annonceId: request.annonceId } }
    );

    res.status(200).send({ message: "RequestOffer updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};



// Supprimer une demande d'offre
exports.deleteRequestOffer = async (req, res) => {
  try {
    const requestOffer_Id = req.params.id;

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    const request = await RequestOffer.findByPk(requestOffer_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestOffer not found." });
    }

    if (request.userId !== req.userId) {
      return res.status(403).send({ message: "Forbidden! You can only delete your own request." });
    }

    await request.destroy();

    res.status(200).send({ message: "RequestOffer deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};



// Récupérer les demandes d'offre par région
exports.findRequestOfferByRegion = async (req, res) => {
  try {
    const { region } = req.params;

    if (!region) {
      return res.status(400).send({ message: "Region parameter is required!" });
    }

    const requests = await RequestOffer.findAll({ where: { region } });

    if (requests.length === 0) {
      return res.status(404).send({ message: `No request offers found for region: ${region}` });
    }

    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Vérifier une demande d'offre (valider la demande)
exports.verifyRequestOffer = async (req, res) => {
  try {
    const requestOffer_Id = req.params.id;
    if (!requestOffer_Id) {
      return res.status(404).send({ message: "AnnonceId is required" });
    }

    const request = await RequestOffer.findByPk(requestOffer_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestOffer not found" });
    }

    request.isValid = true;
    await request.save();

    res.status(200).send({ message: "RequestOffer verified successfully!", request });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};