import React from 'react'
import { FolderOpen } from 'lucide-react'

const CategoriesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FolderOpen className="h-6 w-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        </div>
        <button className="btn-primary">
          Add Category
        </button>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <FolderOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Task Organization</h3>
          <p className="text-gray-500 mb-4">
            Create custom categories to organize your tasks by projects, contexts, or themes.
          </p>
          <button className="btn-primary">Create Category</button>
        </div>
      </div>
    </div>
  )
}

export default CategoriesPage