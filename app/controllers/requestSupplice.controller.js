const db = require("../models");

const RequestSupplice = db.requestSupplice;
const CategoryRequest = db.categoryRequest;
const User = db.user

// Créer une demande de fourniture
exports.createRequestSupplice = async (req, res) => {
  try {
    const { description, nameFourniture, categorie, region, trandate, arrivaldate } = req.body;

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    if (!description || !nameFourniture || !categorie || !region || !trandate || !arrivaldate ) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    const category = await CategoryRequest.findOne({ where: { categoryName: categorie } });
    if (!category) {
      return res.status(404).send({ message: `Category '${categorie}' not found.` });
    }

    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const request = await RequestSupplice.create({
      description,
      nameFourniture,
      categorie,
      region,
      trandate,
      arrivaldate,
      userId: req.userId,
      categoryId: category.categoryId,
    });

    res.status(201).send({ message: "RequestSupplice created successfully!", request });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer toutes les demandes de fourniture
exports.findAllRequestSupplice = async (req, res) => {
  try {
    const requests = await RequestSupplice.findAll();
    if (requests.length === 0) {
      return res.status(404).send({ message: "No request supplies found" });
    }
    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer une demande par ID
exports.findOneRequestSupplice = async (req, res) => {
  try {
    annonce_Id = req.params.id;
    if (!annonce_Id){
      return res.status(404).send({ message: "RequestSupplice Id not found" });
    }

    const request = await RequestSupplice.findByPk(annonce_Id);

    if (!request) {
      return res.status(404).send({ message: "RequestSupplice not found" });
    }
    res.status(200).send(request);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier une demande de fourniture
exports.updateRequestSupplice = async (req, res) => {
  try {
    const { description, nameFourniture, categorie, region, trandate, arrivaldate } = req.body;
    const requestSupplice_Id = req.params.id;
    if (!requestSupplice_Id){
      return res.status(404).send({ message: "RequestSupplice Id not found." });
    }

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    if (!description || !nameFourniture || !categorie || !region || !trandate || !arrivaldate) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    if (new Date(trandate) > new Date(arrivaldate)) {
      return res.status(400).send({ message: "Transaction date cannot be later than arrival date." });
    }

    const request = await RequestSupplice.findByPk(requestSupplice_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestSupplice not found." });
    }

    if (request.userId !== req.userId) {
      return res.status(403).send({ message: "Forbidden! You can only update your own request." });
    }

    const category = await CategoryRequest.findOne({ where: { categoryName: categorie } });
    if (!category) {
      return res.status(404).send({ message: `Category '${categorie}' not found.` });
    }

    await RequestSupplice.update(
      {
        description,
        nameFourniture,
        categorie,
        region,
        trandate,
        arrivaldate,
        categoryId: category.categoryId,
      },
      { where: { annonceId: request.annonceId } }
    );

    res.status(200).send({ message: "RequestSupplice updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer une demande de fourniture
exports.deleteRequestSupplice = async (req, res) => {
  try {
    const requestSupplice_Id = req.params.id;
    if (!requestSupplice_Id){
      return res.status(404).send({ message: "RequestSupplice Id not found." });
    }

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    const request = await RequestSupplice.findByPk(requestSupplice_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestSupplice not found." });
    }

    if (request.userId !== req.userId) {
      return res.status(403).send({ message: "Forbidden! You can only delete your own request." });
    }

    await request.destroy();

    res.status(200).send({ message: "RequestSupplice deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer les demandes de fourniture par région
exports.findRequestSuppliceByRegion = async (req, res) => {
  try {
    const { region } = req.params;

    if (!region) {
      return res.status(400).send({ message: "Region parameter is required!" });
    }

    const requests = await RequestSupplice.findAll({ where: { region } });

    console.log(requests)

    if (requests.length === 0) {
      return res.status(404).send({ message: `No request offers found for region: ${region}` });
    }

    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Vérifier une demande de fourniture (valider la demande)
exports.verifyRequestSupplice = async (req, res) => {
  try {
    const requestSupplice_Id = req.params.id;
    if (!requestSupplice_Id){
      return res.status(404).send({ message: "RequestSupplice Id not found." });
    }
    const request = await RequestSupplice.findByPk(requestSupplice_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestSupplice not found" });
    }

    request.isValid = true;
    await request.save();

    res.status(200).send({ message: "RequestSupplice verified successfully!", request });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
