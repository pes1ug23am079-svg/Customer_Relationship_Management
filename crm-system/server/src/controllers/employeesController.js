// Simple employees controller with hardcoded employees for now
// In the future, this can be extended to use a database model

const employees = [
  { id: 'emp_john', name: 'John Smith' },
  { id: 'emp_priya', name: 'Priya Patel' },
  { id: 'emp_rahul', name: 'Rahul Verma' }
]

// GET /api/employees
exports.getAll = async (req, res) => {
  try {
    res.json({ data: employees })
  } catch (err) {
    console.error('getAll employees error:', err)
    res.status(500).json({ error: 'Failed to fetch employees' })
  }
}

// GET /api/employees/:id
exports.getOne = async (req, res) => {
  try {
    const { id } = req.params
    const employee = employees.find((e) => e.id === id)
    if (!employee) return res.status(404).json({ error: 'Employee not found' })
    res.json({ data: employee })
  } catch (err) {
    console.error('getOne employee error:', err)
    res.status(500).json({ error: 'Failed to fetch employee' })
  }
}

module.exports = exports
