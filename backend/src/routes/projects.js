const express = require('express');
const { validationResult } = require('express-validator');
const prisma = require('../prisma');
const { projectRules } = require('../utils/validation');
const { authenticate, projectRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { members: { some: { userId: req.user.id } } },
    include: { owner: true, members: { include: { user: true } }, tasks: true },
  });
  res.json({ projects });
});

router.post('/', projectRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { name, description } = req.body;
  const project = await prisma.project.create({
    data: {
      name,
      description,
      owner: { connect: { id: req.user.id } },
      members: { create: { user: { connect: { id: req.user.id } }, role: 'ADMIN' } },
    },
  });

  res.json({ project });
});

router.get('/:id', projectRole(), async (req, res) => {
  const id = Number(req.params.id);
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: true,
      members: { include: { user: true } },
      tasks: { include: { assignee: true } },
    },
  });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json({ project });
});

router.post('/:id/members', projectRole('ADMIN'), async (req, res) => {
  const { email, role } = req.body;
  if (!email || !role) return res.status(422).json({ message: 'Email and role are required' });
  if (!['ADMIN', 'MEMBER'].includes(role)) return res.status(422).json({ message: 'Role must be ADMIN or MEMBER' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const projectId = Number(req.params.id);
  const existing = await prisma.projectUser.findUnique({
    where: { userId_projectId: { userId: user.id, projectId } },
  });
  if (existing) return res.status(409).json({ message: 'User already on project' });

  await prisma.projectUser.create({
    data: { project: { connect: { id: projectId } }, user: { connect: { id: user.id } }, role },
  });

  res.json({ message: 'Member added' });
});

module.exports = router;
