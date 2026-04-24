import React from 'react'
import { User } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'

const ProfilePage: React.FC = () => {
  const { user } = useAuthStore()

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <User className="h-6 w-6 text-primary-600" />
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
      </div>

      <div className="card max-w-2xl">
        <div className="text-center mb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 mx-auto mb-4">
            <span className="text-2xl font-bold text-primary-700">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
          <p className="text-gray-500">{user?.email}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              defaultValue={user?.name}
              className="input-field mt-1"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              defaultValue={user?.email}
              className="input-field mt-1"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Member Since</label>
            <input
              type="text"
              defaultValue={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              className="input-field mt-1"
              disabled
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <button className="btn-primary">
            Edit Profile
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage