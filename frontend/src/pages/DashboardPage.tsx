import React from 'react'
import { useQuery } from 'react-query'
import { CheckSquare, FileText, Target, Clock, TrendingUp, Calendar } from 'lucide-react'
import { dashboardApi } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const DashboardPage: React.FC = () => {
  const { 
    data: statsData, 
    isLoading: statsLoading 
  } = useQuery('dashboard-stats', dashboardApi.getStats)

  const { 
    data: activityData, 
    isLoading: activityLoading 
  } = useQuery(['dashboard-activity', { limit: 10 }], 
    () => dashboardApi.getActivity({ limit: 10 })
  )

  const stats = statsData?.data?.data
  const activities = activityData?.data?.data || []

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
        <p className="text-primary-100">
          Here's your productivity overview for today.
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Tasks Card */}
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                  <CheckSquare className="h-6 w-6 text-primary-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{stats.tasks.total}</p>
                <p className="text-sm text-gray-600">
                  {stats.tasks.completed} completed • {stats.tasks.pending} pending
                </p>
              </div>
            </div>
            <div className="mt-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${stats.tasks.completionRate}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.tasks.completionRate}% completion rate
              </p>
            </div>
          </div>

          {/* Notes Card */}
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-100">
                  <FileText className="h-6 w-6 text-success-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Notes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.notes.total}</p>
                <p className="text-sm text-gray-600">
                  {stats.notes.favorites} favorites
                </p>
              </div>
            </div>
          </div>

          {/* Goals Card */}
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning-100">
                  <Target className="h-6 w-6 text-warning-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Goals</p>
                <p className="text-2xl font-bold text-gray-900">{stats.goals.total}</p>
                <p className="text-sm text-gray-600">
                  {stats.goals.completed} completed • {stats.goals.inProgress} active
                </p>
              </div>
            </div>
            <div className="mt-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-warning-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${stats.goals.completionRate}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.goals.completionRate}% completion rate
              </p>
            </div>
          </div>

          {/* Today's Activity Card */}
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error-100">
                  <TrendingUp className="h-6 w-6 text-error-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Today's Activity</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.recentActivity.tasksCompletedToday + 
                   stats.recentActivity.notesCreatedToday + 
                   stats.recentActivity.goalsUpdatedToday}
                </p>
                <p className="text-sm text-gray-600">
                  Total actions today
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Feed */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          
          {activityLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : activities.length > 0 ? (
            <div className="space-y-4">
              {activities.slice(0, 6).map((activity: any, index: number) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.type === 'task' 
                      ? 'bg-primary-100' 
                      : activity.type === 'note' 
                      ? 'bg-success-100' 
                      : 'bg-warning-100'
                  }`}>
                    {activity.type === 'task' && <CheckSquare className="h-4 w-4 text-primary-600" />}
                    {activity.type === 'note' && <FileText className="h-4 w-4 text-success-600" />}
                    {activity.type === 'goal' && <Target className="h-4 w-4 text-warning-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      {activity.action === 'completed' && `Completed ${activity.type}: `}
                      {activity.action === 'created' && `Created ${activity.type}: `}
                      {activity.action === 'updated' && `Updated ${activity.type}: `}
                      <span className="font-medium">{activity.title}</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">No recent activity</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-3">
            <button className="btn-primary text-left flex items-center space-x-2 p-3">
              <CheckSquare className="h-4 w-4" />
              <span>Create New Task</span>
            </button>
            <button className="btn-outline text-left flex items-center space-x-2 p-3">
              <FileText className="h-4 w-4" />
              <span>Add Note</span>
            </button>
            <button className="btn-outline text-left flex items-center space-x-2 p-3">
              <Target className="h-4 w-4" />
              <span>Set Goal</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overdue Items Alert */}
      {stats && stats.tasks.overdue > 0 && (
        <div className="bg-error-50 border border-error-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Clock className="h-5 w-5 text-error-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-error-800">
                You have {stats.tasks.overdue} overdue task{stats.tasks.overdue !== 1 ? 's' : ''}
              </h3>
              <p className="text-sm text-error-700 mt-1">
                Review your tasks and update their due dates or mark them as complete.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPage