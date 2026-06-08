const db = require("../models");

const RequestSupplice = db.requestSupplice;
const CategoryRequest = db.categoryRequest;
const SupplyType = db.supplyType;
const User = db.user;

// Créer une demande de fourniture
exports.createRequestSupplice = async (req, res) => {
  try {
    const {
      description,
      nameFourniture,
      categoryId,
      region,
      trandate,
      arrivaldate,
      supplyTypeIds
    } = req.body;

    console.log(req.body);

    // 🔧 Assurer que supplyTypeIds est toujours un tableau
    let supplyIds = supplyTypeIds;
    if (supplyTypeIds && !Array.isArray(supplyTypeIds)) {
      supplyIds = [supplyTypeIds];
    }

    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    if (!description || !nameFourniture || !region || !trandate || !arrivaldate || !categoryId) {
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

    const request = await RequestSupplice.create({
      description,
      nameFourniture,
      region,
      trandate,
      arrivaldate,
      userId: req.userId,
      categoryId
    });

    if (supplyIds && supplyIds.length > 0) {
      await request.addSupplyTypes(supplyIds);
    }

    res.status(201).send({ message: "RequestSupplice created successfully!", request });

  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer toutes les demandes de fourniture
exports.findAllRequestSupplice = async (req, res) => {
  try {
    const requests = await RequestSupplice.findAll({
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
      return res.status(404).send({ message: "No request supplies found." });
    }

    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Récupérer une demande par ID
exports.findOneRequestSupplice = async (req, res) => {
  try {
    const requestSupplice_Id = req.params.id;
    if (!requestSupplice_Id) {
      return res.status(404).send({ message: "RequestSupplice Id is required" });
    }

    const request = await RequestSupplice.findByPk(requestSupplice_Id, {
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
    const requestSupplice_Id = req.params.id;

    // Normalize supplyTypeIds (handle case where it's a single value)
    let supplyIds = supplyTypeIds;
    if (supplyTypeIds && !Array.isArray(supplyTypeIds)) {
      supplyIds = [supplyTypeIds];
    }

    // Check user authentication
    if (!req.userId) {
      return res.status(401).send({ message: "Unauthorized! User not authenticated." });
    }

    // Validate required fields
    if (!description || !nameFourniture || !region || !trandate || !arrivaldate || !categoryId) {
      return res.status(400).send({ message: "All fields are required!" });
    }

    // Validate date order
    if (new Date(trandate) > new Date(arrivaldate)) {
      return res.status(400).send({ message: "Transaction date cannot be later than arrival date." });
    }

    // Fetch the request by ID
    const request = await RequestSupplice.findByPk(requestSupplice_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestSupplice not found." });
    }

    // Check ownership
    if (request.userId !== req.userId) {
      return res.status(403).send({ message: "Forbidden! You can only update your own request." });
    }

    // Validate category
    const category = await CategoryRequest.findByPk(categoryId);
    if (!category) {
      return res.status(404).send({ message: `Category with ID '${categoryId}' not found.` });
    }

    // Update the request fields
    await RequestSupplice.update(
      {
        description,
        nameFourniture,
        region,
        trandate,
        arrivaldate,
        categoryId
      },
      { where: { annonceId: request.annonceId } }
    );

    // Update the many-to-many relationship (supply types)
    if (supplyIds && supplyIds.length > 0) {
      await request.setSupplyTypes(supplyIds);
    }

    res.status(200).send({ message: "RequestSupplice updated successfully!" });

  } catch (error) {
    console.error("Update error:", error);
    res.status(500).send({ message: error.message });
  }
};



// Supprimer une demande de fourniture
exports.deleteRequestSupplice = async (req, res) => {
  try {
    const requestSupplice_Id = req.params.id;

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

    const requests = await RequestSupplice.findAll({
      where: { region },
      include: [SupplyType]
    });

    if (requests.length === 0) {
      return res.status(404).send({ message: `No request supplies found for region: ${region}` });
    }

    res.status(200).send(requests);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};


// Vérifier une demande de fourniture
exports.verifyRequestSupplice = async (req, res) => {
  try {
    const requestSupplice_Id = req.params.id;

    const request = await RequestSupplice.findByPk(requestSupplice_Id);
    if (!request) {
      return res.status(404).send({ message: "RequestSupplice not found" });
    }

    await RequestSupplice.update(
      { isValid: !request.isValid },
      { where: { annonceId: requestSupplice_Id } }
    );

    res.status(200).send({ message: "RequestSupplice verification status updated!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

