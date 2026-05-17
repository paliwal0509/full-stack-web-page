const express = require('express');
const { validationResult } = require('express-validator');
const prisma = require('../prisma');
const { taskRules } = require('../utils/validation');
const { authenticate, projectRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

const parseProjectId = (value) => Number(value);
const isValidStatus = (status) => ['TODO', 'IN_PROGRESS', 'DONE'].includes(status);

const validateProjectMember = async (projectId, userId) => {
  return prisma.projectUser.findUnique({
    where: { userId_projectId: { userId, projectId } },
  });
};

router.post('/:projectId', projectRole('ADMIN'), taskRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const projectId = parseProjectId(req.params.projectId);
  const { title, description, dueDate, assigneeId } = req.body;

  let assigneeConnect;
  if (assigneeId) {
    const assignee = await prisma.user.findUnique({ where: { id: Number(assigneeId) } });
    if (!assignee) return res.status(404).json({ message: 'Assignee not found' });
    const isMember = await validateProjectMember(projectId, assignee.id);
    if (!isMember) return res.status(422).json({ message: 'Assignee must be a project member' });
    assigneeConnect = { connect: { id: assignee.id } };
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
      project: { connect: { id: projectId } },
      assignee: assigneeConnect,
    },
  });

  res.json({ task });
});

router.patch('/:taskId', async (req, res) => {
  const taskId = Number(req.params.taskId);
  const { status, assigneeId } = req.body;
  const task = await prisma.task.findUnique({ where: { id: taskId }, include: { project: true } });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const membership = await validateProjectMember(task.projectId, req.user.id);
  if (!membership) return res.status(403).json({ message: 'Access denied' });

  const data = {};
  if (status) {
    if (!isValidStatus(status)) return res.status(422).json({ message: 'Invalid status value' });
    data.status = status;
  }

  if (assigneeId !== undefined) {
    if (assigneeId === null || assigneeId === '') {
      data.assigneeId = null;
    } else {
      const assignee = await prisma.user.findUnique({ where: { id: Number(assigneeId) } });
      if (!assignee) return res.status(404).json({ message: 'Assignee not found' });
      const isMember = await validateProjectMember(task.projectId, assignee.id);
      if (!isMember) return res.status(422).json({ message: 'Assignee must be a project member' });
      data.assignee = { connect: { id: assignee.id } };
    }
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ message: 'No valid update fields provided' });
  }

  const updated = await prisma.task.update({ where: { id: taskId }, data });
  res.json({ task: updated });
});

module.exports = router;
