const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'contacts.json');
const ALLOWED_GROUPS = ['family', 'friends', 'work'];
const ALLOWED_FIELDS = ['name', 'email', 'phone', 'group'];

async function readAll() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    throw error;
  }
}

async function writeAll(contacts) {
  await fs.writeFile(DATA_FILE, JSON.stringify(contacts, null, 2), 'utf-8');
}

function extractValidFields(data, { partial = false } = {}) {
  const fields = {};
  const errors = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { fields, errors: ['Body must be a JSON object'] };
  }

  for (const key of ALLOWED_FIELDS) {
    if (!Object.hasOwn(data, key)) {
      if (!partial && (key === 'name' || key === 'email')) {
        errors.push(`${key} is required`);
      }
      continue;
    }

    const value = data[key];
    if (typeof value !== 'string') {
      errors.push(`${key} must be a string`);
    } else if (key === 'name' && !value.trim()) {
      errors.push('name cannot be empty');
    } else if (key === 'email' && !value.includes('@')) {
      errors.push('email must contain @');
    } else if (key === 'group' && !ALLOWED_GROUPS.includes(value)) {
      errors.push(`group must be one of: ${ALLOWED_GROUPS.join(', ')}`);
    } else {
      fields[key] = value;
    }
  }

  return { fields, errors };
}

function validate(data, options = {}) {
  return extractValidFields(data, options).errors;
}

async function findAll(groupFilter) {
  const contacts = await readAll();

  if (groupFilter !== undefined && groupFilter !== null) {
    const normalized = String(groupFilter).toLowerCase();
    return contacts.filter((c) => c.group?.toLowerCase() === normalized);
  }

  return contacts;
}

async function findById(id) {
  const contacts = await readAll();
  return contacts.find((c) => c.id === id) || null;
}

async function create(payload) {
  const contacts = await readAll();
  const { fields } = extractValidFields(payload);
  const now = new Date().toISOString();

  const newContact = {
    id: crypto.randomUUID(),
    ...fields,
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

  const { fields } = extractValidFields(payload);
  const updatedContact = {
    id: contacts[index].id,
    ...fields,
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

  const { fields } = extractValidFields(payload, { partial: true });
  const updatedContact = {
    ...contacts[index],
    ...fields,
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