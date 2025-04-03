const db = require("../models");
const Role = db.roles;

// Créer un nouveau rôle
exports.createRole = async (req, res) => {
  try {
    if (!req.body.roleName) {
      return res.status(400).send({ message: "roleName is required" });
    }
    const role = await Role.create(req.body);
    res.status(201).send({ message: "Role created successfully!", role });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer tous les rôles
exports.findAllRole = async (req, res) => {
  try {
    const roles = await Role.findAll();
    if (roles.length === 0) {
      return res.status(404).send({ message: "No roles found" });
    }
    res.status(200).send(roles);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Récupérer un rôle par ID
exports.findOneRole = async (req, res) => {
  try {
    const role_id=req.params.id;
    const role = await Role.findByPk(role_id);
    if (!role) {
      return res.status(404).send({ message: "Role not found" });
    }
    res.status(200).send(role);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Modifier un rôle
exports.updateRole = async (req, res) => {
  try {
    if (!req.body.roleName) {
      return res.status(400).send({ message: "roleName is required for update" });
    }
    const role_id=req.params.id;
    const [updated] = await Role.update(req.body, { 
      where: { roleId: role_id } 
    });
    if (!updated) {
      return res.status(404).send({ message: "Role not found" });
    }

    // Récupérer le rôle mis à jour
    const updatedRole = await Role.findByPk(role_id );
    res.status(200).send({ message: "Role updated successfully!", role: updatedRole });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Supprimer un rôle
exports.deleteRole = async (req, res) => {
  try {
    const role_id=req.params.id;
    const deleted = await Role.destroy({ 
      where: { roleId: role_id } 
    });
    if (!deleted) {
      return res.status(404).send({ message: "Role not found" });
    }
    res.status(200).send({ message: "Role deleted successfully!" });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
