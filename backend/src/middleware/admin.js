export const adminMiddleware = (req, res, next) => {
  if (req.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
  next();
};
