export const errorHandler = (err, req, res, _next) => {
  console.error(err);
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Erreur serveur interne';
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'Fichier trop volumineux (max 2 Mo)';
  } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    status = 400;
    message = 'Fichier invalide';
  } else if (message.includes('Format non supporté')) {
    status = 400;
  }
  res.status(status).json({ message, ...(process.env.NODE_ENV === 'development' && { stack: err.stack }) });
};

export class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
