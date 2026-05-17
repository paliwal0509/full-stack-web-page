const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Authorization token required' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const projectRole = (required = 'MEMBER') => {
  return async (req, res, next) => {
    const projectId = Number(req.params.id || req.params.projectId || req.body.projectId);
    if (!projectId) return res.status(400).json({ message: 'Project ID is required' });

    const membership = await prisma.projectUser.findUnique({
      where: { userId_projectId: { userId: req.user.id, projectId } },
    });

    if (!membership) return res.status(403).json({ message: 'Access denied' });
    if (required === 'ADMIN' && membership.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin role required' });
    }

    req.projectRole = membership.role;
    next();
  };
};

module.exports = { authenticate, projectRole };
