import React from 'react'
import { CheckSquare } from 'lucide-react'

const TasksPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CheckSquare className="h-6 w-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        </div>
        <button className="btn-primary">
          Add Task
        </button>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <CheckSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Task Management</h3>
          <p className="text-gray-500 mb-4">
            Create, organize, and track your tasks with priorities, due dates, and categories.
          </p>
          <button className="btn-primary">Get Started</button>
        </div>
      </div>
    </div>
  )
}

export default TasksPage