const express = require('express');
const prisma = require('../prisma');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { members: { some: { userId: req.user.id } } },
    include: {
      tasks: { include: { assignee: true } },
      members: { include: { user: true } },
    },
  });

  const summary = projects.map((project) => ({
    id: project.id,
    name: project.name,
    totalTasks: project.tasks.length,
    completed: project.tasks.filter((task) => task.status === 'DONE').length,
    overdue: project.tasks.filter((task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE').length,
    members: project.members.map((member) => ({ id: member.user.id, name: member.user.name, role: member.role })),
  }));

  res.json({ summary });
});

module.exports = router;
