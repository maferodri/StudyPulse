import { useState } from 'react'
import { AppLayout, type AppView } from './layouts/AppLayout'
import { DashboardView } from './features/dashboard/components/DashboardView'
import { ActivityCatalogView } from './features/activities/components/ActivityCatalogView'
import { TaskCatalogView } from './features/tasks/components/TaskCatalogView'
import type { Activity } from './features/activities/types/activity.types'

function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard')
  const [pendingTaskActivityId, setPendingTaskActivityId] = useState<number | null>(null)
  const [pendingCreateTask, setPendingCreateTask] = useState<boolean>(false)
  const [pendingCreateActivity, setPendingCreateActivity] = useState<boolean>(false)

  const handleNavigate = (view: AppView) => {
    setPendingTaskActivityId(null)
    setPendingCreateTask(false)
    setPendingCreateActivity(false)
    setActiveView(view)
  }

  const handleCreateTask = () => {
    setPendingTaskActivityId(null)
    setPendingCreateTask(true)
    setPendingCreateActivity(false)
    setActiveView('tasks')
  }

  const handleCreateActivity = () => {
    setPendingTaskActivityId(null)
    setPendingCreateTask(false)
    setPendingCreateActivity(true)
    setActiveView('activities')
  }

  const handleAddTask = (activity: Activity) => {
    setPendingTaskActivityId(activity.id)
    setPendingCreateTask(false)
    setPendingCreateActivity(false)
    setActiveView('tasks')
  }

  return (
    <AppLayout activeView={activeView} onNavigate={handleNavigate}>
      {activeView === 'dashboard' && (
        <DashboardView
          onNavigateToTasks={() => handleNavigate('tasks')}
          onCreateTask={handleCreateTask}
          onCreateActivity={handleCreateActivity}
        />
      )}

      {activeView === 'activities' && (
        <ActivityCatalogView
          onAddTask={handleAddTask}
          initialCreateOpen={pendingCreateActivity}
          onInitialCreateConsumed={() => setPendingCreateActivity(false)}
        />
      )}

      {activeView === 'tasks' && (
        <TaskCatalogView
          initialActivityId={pendingTaskActivityId}
          initialCreateOpen={pendingCreateTask}
          onInitialActivityConsumed={() => {
            setPendingTaskActivityId(null)
            setPendingCreateTask(false)
          }}
        />
      )}
    </AppLayout>
  )
}

export default App
