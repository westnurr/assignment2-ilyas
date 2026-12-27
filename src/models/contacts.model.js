const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'contacts.json');
const ALLOWED_GROUPS = ['family', 'friends', 'work', 'study', 'other'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

async function readAll() {
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function writeAll(contacts) {
  await fs.writeFile(DATA_FILE, JSON.stringify(contacts, null, 2), 'utf-8');
}

function validate(data, { partial = false } = {}) {
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['Request body must be a JSON object'];
  }

  if (partial && Object.keys(data).length === 0) {
    return ['At least one field must be provided for update'];
  }

  const shouldCheck = (field) => !partial || data[field] !== undefined;

  if (shouldCheck('name')) {
    if (typeof data.name !== 'string' || data.name.trim().length < 2) {
      errors.push('name is required and must be at least 2 characters long');
    }
  }

  if (shouldCheck('email')) {
    if (typeof data.email !== 'string' || !EMAIL_REGEX.test(data.email.trim())) {
      errors.push('email is required and must be a valid email address');
    }
  }

  if (shouldCheck('phone')) {
    if (typeof data.phone !== 'string' || !PHONE_REGEX.test(data.phone.trim())) {
      errors.push('phone is required and must be a valid phone number');
    }
  }

  if (shouldCheck('group')) {
    if (
      typeof data.group !== 'string' ||
      !ALLOWED_GROUPS.includes(data.group.trim().toLowerCase())
    ) {
      errors.push(`group must be one of: ${ALLOWED_GROUPS.join(', ')}`);
    }
  }

  return errors;
}

async function findAll(groupFilter) {
  const contacts = await readAll();

  if (groupFilter) {
    const normalized = groupFilter.trim().toLowerCase();
    return contacts.filter((c) => c.group.toLowerCase() === normalized);
  }

  return contacts;
}

async function findById(id) {
  const contacts = await readAll();
  return contacts.find((c) => c.id === id) || null;
}

async function create(payload) {
  const contacts = await readAll();
  const now = new Date().toISOString();

  const newContact = {
    id: crypto.randomUUID(),
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    group: payload.group.trim().toLowerCase(),
    createdAt: now,
    updatedAt: now,
  };

  contacts.push(newContact);
  await writeAll(contacts);

  return newContact;
}

async function replace(id, payload) {
  const contacts = await readAll();
  const index = contacts.findIndex((c) => c.id === id);

  if (index === -1) {
    return null;
  }

  const updatedContact = {
    id: contacts[index].id,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    group: payload.group.trim().toLowerCase(),
    createdAt: contacts[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  contacts[index] = updatedContact;
  await writeAll(contacts);

  return updatedContact;
}

async function update(id, payload) {
  const contacts = await readAll();
  const index = contacts.findIndex((c) => c.id === id);

  if (index === -1) {
    return null;
  }

  const current = contacts[index];
  const updatedContact = {
    ...current,
    ...(payload.name !== undefined && { name: payload.name.trim() }),
    ...(payload.email !== undefined && { email: payload.email.trim().toLowerCase() }),
    ...(payload.phone !== undefined && { phone: payload.phone.trim() }),
    ...(payload.group !== undefined && { group: payload.group.trim().toLowerCase() }),
    updatedAt: new Date().toISOString(),
  };

  contacts[index] = updatedContact;
  await writeAll(contacts);

  return updatedContact;
}

async function remove(id) {
  const contacts = await readAll();
  const index = contacts.findIndex((c) => c.id === id);

  if (index === -1) {
    return false;
  }

  contacts.splice(index, 1);
  await writeAll(contacts);

  return true;
}

module.exports = {
  validate,
  findAll,
  findById,
  create,
  replace,
  update,
  remove,
};