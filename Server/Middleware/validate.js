const { validationResult } = require('express-validator');

// Checks express-validator results and returns uniform JSON errors
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    ok: false,
    error: 'Validation failed',
    details: errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    })),
  });
}

module.exports = {
  handleValidationErrors,
};
