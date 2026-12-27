function methodNotAllowed(allowedMethods) {
  const allowValue = allowedMethods.join(', ');

  return (req, res) => {
    res.set('Allow', allowValue);
    return res.status(405).json({
      error: {
        status: 405,
        message: `Method ${req.method} not allowed on ${req.originalUrl}`,
      },
    });
  };
}

module.exports = methodNotAllowed;