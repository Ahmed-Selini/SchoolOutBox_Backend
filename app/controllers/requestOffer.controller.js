const { where } = require("sequelize");
const db = require("../models");
const RequestOffer = db.requestOffer;
const CategoryRequest = db.categoryRequest;
const User = db.user;
const SupplyType = db.supplyType;


// image Upload
const multer = require("multer");
const path = require("path");

// Créer une demande d'offre
exports.createRequestOffer = async (req, res) => {
  try {
    const {
      description,
      nameFourniture,
      region,
      trandate,
      arrivaldate,
      supplyTypeIds,
      categoryId
    } = req.body;

    console.log(req.body);

    // 🔧 Fix pour supplyTypeIds
    let supplyIds = supplyTypeIds;
    if (supplyTypeIds && !Array.isArray(supplyTypeIds)) {
      supplyIds = [supplyTypeIds];
    }

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    if (!description || !nameFourniture || !region || !trandate || !arrivaldate || !categoryId || !req.file) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    if (new Date(trandate) > new Date(arrivaldate)) {
      return res.status(400).send({ message: "Transaction date cannot be later than arrival date." });
    }

    const category = await CategoryRequest.findByPk(categoryId);
    if (!category) {
      return res.status(404).send({ message: `Category with ID '${categoryId}' not found.` });
    }

    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const Image = req.file ? req.file.path : 'Images/147822445852.jpeg';

    const request = await RequestOffer.create({
      description,
      nameFourniture,
      region,
      image: Image,
      trandate,
      arrivaldate,
      userId: req.userId,
      categoryId
    });

    if (supplyIds && supplyIds.length > 0) {
      await request.addSupplyTypes(supplyIds);
    }

    res.status(201).send({ message: "RequestOffer created successfully!", request });

  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer toutes les demandes d'offre
exports.findAllRequestOffer = async (req, res) => {
  try {
    const requests = await RequestOffer.findAll({
      include: [
        {
          model: SupplyType
        },
        {
          model: CategoryRequest,
          attributes: ['categoryName'],
        },
        {
          model: User,
          attributes: ['firstName', 'lastName', 'phoneNum']
        }
      ]
    });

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
    const requestOffer_Id = req.params.id;
    if (!requestOffer_Id) {
      return res.status(404).send({ message: "AnnonceId is required" });
    }

    const request = await RequestOffer.findOne({ where: { annonceId: requestOffer_Id } }, {
      include: [
        {
          model: SupplyType
        },
        {
          model: CategoryRequest,
          attributes: ['categoryName'],
        },
        {
          model: User,
          attributes: ['firstName', 'lastName', 'phoneNum']
        }
      ]
    });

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
    const {
      description,
      nameFourniture,
      region,
      trandate,
      arrivaldate,
      supplyTypeIds,
      categoryId
    } = req.body;

    const requestOffer_Id = req.params.id;

    // Fix supplyTypeIds normalization
    let supplyIds = supplyTypeIds;
    if (supplyIds && !Array.isArray(supplyIds)) {
      supplyIds = [supplyIds];
    } else if (!supplyIds) {
      supplyIds = [];
    }

    console.log("Incoming supplyTypeIds:", supplyIds);


    // Auth check
    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    // Input validation
    if (!description || !nameFourniture || !region || !trandate || !arrivaldate || !categoryId) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    const tranDateObj = new Date(trandate);
    const arrivalDateObj = new Date(arrivaldate);

    if (isNaN(tranDateObj) || isNaN(arrivalDateObj)) {
      return res.status(400).send({ message: "Invalid date format." });
    }

    if (tranDateObj > arrivalDateObj) {
      return res.status(400).send({ message: "Transaction date cannot be later than arrival date." });
    }

    // Fetch existing offer
    const request = await RequestOffer.findByPk(requestOffer_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestOffer not found." });
    }

    // Ensure ownership
    if (request.userId !== req.userId) {
      return res.status(403).send({ message: "Forbidden! You can only update your own request." });
    }

    // Validate category
    const category = await CategoryRequest.findByPk(categoryId);
    if (!category) {
      return res.status(404).send({ message: `Category with ID '${categoryId}' not found.` });
    }

    // Update image if new one uploaded
    const updatedImage = req.file ? req.file.path : request.image;

    // Perform update
    await request.update({
      description,
      nameFourniture,
      region,
      trandate: tranDateObj,
      arrivaldate: arrivalDateObj,
      categoryId,
      image: updatedImage
    });

    // Update supply types
    if (supplyIds.length > 0) {
      const validTypes = await SupplyType.findAll({
        where: { typeId: supplyIds }
      });

      const validTypeIds = validTypes.map(t => t.typeId);
      if (validTypeIds.length !== supplyIds.length) {
        return res.status(400).send({ message: "One or more supply type IDs are invalid." });
      }

      await request.setSupplyTypes(validTypeIds);
    }


    return res.status(200).send({ message: "RequestOffer updated successfully!", request });

  } catch (error) {
    console.error("Update error:", error);
    return res.status(500).send({ message: "An error occurred while updating the offer.", error: error.message });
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

    const requests = await RequestOffer.findAll({ where: { region }, include: [SupplyType] });

    if (requests.length === 0) {
      return res.status(404).send({ message: `No request offers found for region: ${region}` });
    }

    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Vérifier une demande d'offre (valider la demande)
exports.updateVerificationStatus = async (req, res) => {
  try {
    const requestOffer_Id = req.params.id;

    const request = await RequestOffer.findByPk(requestOffer_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestOffer not found" });
    }

    await RequestOffer.update(
      { isValid: !request.isValid },
      { where: { annonceId: requestOffer_Id } }
    );

    res.status(200).send({ message: "RequestOffer verification status updated!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Multer Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "Images");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

exports.upload = multer({
  storage: storage,
  limits: { fileSize: 1000000 },
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|gif|webp/;
    const mimeType = fileTypes.test(file.mimetype);
    const extname = fileTypes.test(path.extname(file.originalname));

    if (mimeType && extname) {
      return cb(null, true);
    }
    cb("Give proper files format to upload");
  },
}).single("image");
