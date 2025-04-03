const db = require("../models");
const CategoryRequest = db.categoryRequest;

// Créer une nouvelle catégorie
exports.createRequestCategory = async (req, res) => {
  try {
    const { categoryName, categoryType } = req.body;

    if (!categoryName || !categoryType) {
      return res.status(400).send({ message: "Tous les champs sont obligatoires !" });
    }

    const category = await CategoryRequest.create(req.body);
    res.status(201).send({ message: "Catégorie créée avec succès !", category });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer toutes les catégories
exports.findAllRequestCategory = async (req, res) => {
  try {
    const categories = await CategoryRequest.findAll();
    
    if (!categories.length) {
      return res.status(404).send({ message: "Aucune catégorie trouvée." });
    }

    res.status(200).send(categories);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer une catégorie par ID
exports.findOneRequestCategory = async (req, res) => {
  try {
    const category_Id = req.params.id;

    if (!category_Id) {
      return res.status(400).send({ message: "ID de catégorie non fourni !" });
    }

    const category = await CategoryRequest.findByPk(category_Id);

    if (!category) {
      return res.status(404).send({ message: "Catégorie non trouvée." });
    }

    res.status(200).send(category);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier une catégorie
exports.updateRequestCategory = async (req, res) => {
  try {
    const category_Id = req.params.id;
    const { categoryName, categoryType } = req.body;

    if (!category_Id) {
      return res.status(400).send({ message: "ID de catégorie non fourni !" });
    }

    const existingCategory = await CategoryRequest.findByPk(category_Id);
    if (!existingCategory) {
      return res.status(404).send({ message: "Catégorie non trouvée." });
    }

    if (!categoryName && !categoryType) {
      return res.status(400).send({ message: "Aucune donnée à mettre à jour !" });
    }

    await CategoryRequest.update(req.body, { where: { categoryId: category_Id } });

    res.status(200).send({ message: "Catégorie mise à jour avec succès !" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer une catégorie
exports.deleteRequestCategory = async (req, res) => {
  try {
    const category_Id = req.params.id;

    if (!category_Id) {
      return res.status(400).send({ message: "ID de catégorie non fourni !" });
    }

    const existingCategory = await CategoryRequest.findByPk(category_Id);
    if (!existingCategory) {
      return res.status(404).send({ message: "Catégorie non trouvée." });
    }

    await CategoryRequest.destroy({ where: { categoryId: category_Id } });

    res.status(200).send({ message: "Catégorie supprimée avec succès !" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
