const express = require('express');
const contactsController = require('../controllers/contacts.controller');
const contactsModel = require('../models/contacts.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(contactsController.getAllContacts)
  .post(validate(contactsModel.validate), contactsController.createContact)
  .all(methodNotAllowed(['GET', 'POST']));

router
  .route('/:id')
  .get(contactsController.getContactById)
  .put(validate(contactsModel.validate), contactsController.replaceContact)
  .patch(
    validate(contactsModel.validate, { partial: true }),
    contactsController.updateContact
  )
  .delete(contactsController.deleteContact)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

module.exports = router;