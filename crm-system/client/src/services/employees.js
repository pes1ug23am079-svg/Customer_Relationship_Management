import api from './api'

export async function fetchEmployees() {
  try {
    console.log('Fetching employees from /employees')
    const res = await api.get('/employees')
    console.log('Employees response:', res)
    return res.data
  } catch (err) {
    console.error('Error fetching employees:', err.message)
    // Return fallback employees if API fails
    return {
      data: [
        { id: 'emp_john', name: 'John Smith' },
        { id: 'emp_priya', name: 'Priya Patel' },
        { id: 'emp_rahul', name: 'Rahul Verma' }
      ]
    }
  }
}

export async function fetchEmployee(id) {
  try {
    const res = await api.get(`/employees/${id}`)
    return res.data
  } catch (err) {
    console.error('Error fetching employee:', err.message)
    return null
  }
}

export default {
  fetchEmployees,
  fetchEmployee
}
