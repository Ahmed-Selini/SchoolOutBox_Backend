const db = require("../models");
const SupplyType = db.supplyType;
const CategoryRequest = db.categoryRequest;

// Créer un nouveau supply type avec une catégorie associée
exports.createSupplyType = async (req, res) => {
  try {
    if (!req.body.typeName || !req.body.categoryId) {
      return res.status(400).send({ message: "typeName and categoryId are required" });
    }

    const category = await CategoryRequest.findByPk(req.body.categoryId);
    if (!category) {
      return res.status(404).send({ message: "Category not found" });
    }

    const supplyType = await SupplyType.create({
      typeName: req.body.typeName,
      categoryId: req.body.categoryId
    });

    res.status(201).send({ message: "Supply type created successfully!", supplyType });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

exports.findAllSupplyType = async (req, res) => {
  try {
    const supplyTypes = await SupplyType.findAll({
      include: {
        model: CategoryRequest,
        attributes: ['categoryName'],
        
      }
    });
    if (supplyTypes.length === 0) {
      return res.status(404).send({ message: "No supply types found" });
    }
    res.status(200).send(supplyTypes);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer un supply type par ID avec la catégorie associée
exports.findOneSupplyType = async (req, res) => {
  try {
    const supplyType_Id = req.params.id;
    if (!supplyType_Id) {
      return res.status(404).send({ message: "supplyType ID not Provided" });
    }

    const supplyType = await SupplyType.findByPk(supplyType_Id, {
      include: {
        model: CategoryRequest,
        attributes: ['categoryName'],
      }
    });

    if (!supplyType) {
      return res.status(404).send({ message: "Supply type not found" });
    }
    res.status(200).send(supplyType);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier un supply type (en s'assurant que la catégorie existe)
exports.updateSupplyType = async (req, res) => {
  try {
    if (!req.body.categoryId && !req.body.typeName) {
      return res.status(400).send({ message: "At least one field (categoryId or typeName) is required for update" });
    }

    const supplyType_Id = req.params.id;
    if (!supplyType_Id) {
      return res.status(404).send({ message: "supplyType ID not Provided" });
    }

    if (req.body.categoryId) {
      const category = await CategoryRequest.findByPk(req.body.categoryId);
      if (!category) {
        return res.status(404).send({ message: "Category not found" });
      }
    }

    const [updated] = await SupplyType.update(req.body, {
      where: { typeId: supplyType_Id },
    });

    if (!updated) {
      return res.status(404).send({ message: "Supply type not found" });
    }

    res.status(200).send({ message: "Supply type updated successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer un supply type
exports.deleteSupplyType = async (req, res) => {
  try {
    const supplyType_Id = req.params.id;
    if (!supplyType_Id) {
      return res.status(404).send({ message: "supplyType ID not Provided" });
    }

    const deleted = await SupplyType.destroy({
      where: { typeId: supplyType_Id },
    });

    if (!deleted) {
      return res.status(404).send({ message: "Supply type not found" });
    }

    res.status(200).send({ message: "Supply type deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
