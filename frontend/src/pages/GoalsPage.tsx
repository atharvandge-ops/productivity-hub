import React from 'react'
import { Target } from 'lucide-react'

const GoalsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Target className="h-6 w-6 text-warning-600" />
          <h1 className="text-2xl font-bold text-gray-900">Goals</h1>
        </div>
        <button className="btn-primary">
          Add Goal
        </button>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Goal Tracking</h3>
          <p className="text-gray-500 mb-4">
            Set and track your personal and professional goals with progress monitoring.
          </p>
          <button className="btn-primary">Set First Goal</button>
        </div>
      </div>
    </div>
  )
}

export default GoalsPage