const contactsModel = require('../models/contacts.model');

async function getAllContacts(req, res) {
  const contacts = await contactsModel.findAll(req.query.group);
  return res.status(200).json({
    count: contacts.length,
    data: contacts,
  });
}

async function getContactById(req, res) {
  const contact = await contactsModel.findById(req.params.id);

  if (!contact) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Contact not found',
      },
    });
  }

  return res.status(200).json({ data: contact });
}

async function createContact(req, res) {
  const created = await contactsModel.create(req.body);
  res.set('Location', `/api/contacts/${created.id}`);
  return res.status(201).json({ data: created });
}

async function replaceContact(req, res) {
  const updated = await contactsModel.replace(req.params.id, req.body);

  if (!updated) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Contact not found',
      },
    });
  }

  return res.status(200).json({ data: updated });
}

async function updateContact(req, res) {
  const updated = await contactsModel.update(req.params.id, req.body);

  if (!updated) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Contact not found',
      },
    });
  }

  return res.status(200).json({ data: updated });
}

async function deleteContact(req, res) {
  const deleted = await contactsModel.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Contact not found',
      },
    });
  }

  return res.status(204).send();
}

module.exports = {
  getAllContacts,
  getContactById,
  createContact,
  replaceContact,
  updateContact,
  deleteContact,
};