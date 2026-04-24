import React from 'react'
import { FileText } from 'lucide-react'

const NotesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="h-6 w-6 text-success-600" />
          <h1 className="text-2xl font-bold text-gray-900">Notes</h1>
        </div>
        <button className="btn-success">
          Add Note
        </button>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Note Taking</h3>
          <p className="text-gray-500 mb-4">
            Capture your thoughts, ideas, and important information with rich text notes.
          </p>
          <button className="btn-success">Create First Note</button>
        </div>
      </div>
    </div>
  )
}

export default NotesPage