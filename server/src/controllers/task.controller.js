const Task = require('../models/Task');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create a task
// @route   POST /api/v1/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res) => {
    req.body.createdBy = req.user.id;
    const task = await Task.create(req.body);
    await task.populate('createdBy', 'name email');

    res.status(201).json({ success: true, message: 'Task created.', task });
});

// @desc    Get tasks (own tasks for users, all for admins)
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = asyncHandler(async (req, res) => {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user.id };

    // Optional query filters
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
        Task.find(filter)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        Task.countDocuments(filter),
    ]);

    res.status(200).json({
        success: true,
        count: tasks.length,
        total,
        totalPages: Math.ceil(total / limit),
        page,
        tasks,
    });
});

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email');

    if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Users can only view their own tasks
    if (req.user.role !== 'admin' && task.createdBy._id.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, task });
});

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res) => {
    let task = await Task.findById(req.params.id);

    if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Only owner or admin can update
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    })
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email');

    res.status(200).json({ success: true, message: 'Task updated.', task });
});

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Only owner or admin can delete
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    await task.deleteOne();
    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
});

// @desc    Get task stats
// @route   GET /api/v1/tasks/stats
// @access  Private
exports.getTaskStats = asyncHandler(async (req, res) => {
    const matchFilter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const stats = await Task.aggregate([
        { $match: matchFilter },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
            },
        },
    ]);

    const result = { todo: 0, 'in-progress': 0, done: 0 };
    stats.forEach((s) => (result[s._id] = s.count));

    res.status(200).json({ success: true, stats: result });
});
