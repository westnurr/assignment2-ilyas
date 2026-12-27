const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const contactsRouter = require('./routes/contacts.routes');

const app = express();

// 1. Request ID
app.use(requestId);

// 2. Logger
app.use(logger);

// 3. Body parser
app.use(express.json());

// 4. Info route & resource router
app
  .route('/')
  .get((req, res) => {
    res.status(200).json({
      data: {
        fullName: 'Nurasyl Ilyas',
        group: 'SE-2536',
        studentId: '254188',
        variant: 8,
        resource: 'Contacts',
        endpoints: [
          'GET /',
          'GET /api/contacts',
          'GET /api/contacts/:id',
          'POST /api/contacts',
          'PUT /api/contacts/:id',
          'PATCH /api/contacts/:id',
          'DELETE /api/contacts/:id',
        ],
      },
    });
  })
  .all(methodNotAllowed(['GET']));

app.use('/api/contacts', contactsRouter);

// 5. Not found (404)
app.use(notFound);

// 6. Centralized error handler (always last)
app.use(errorHandler);

module.exports = app;