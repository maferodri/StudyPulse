import { useState } from 'react'
import { AppLayout, type AppView } from './layouts/AppLayout'
import { ActivityCatalogView } from './features/activities/components/ActivityCatalogView'
import { TaskCatalogView } from './features/tasks/components/TaskCatalogView'
import type { Activity } from './features/activities/types/activity.types'

function App() {
  const [activeView, setActiveView] = useState<AppView>('activities')
  const [pendingTaskActivityId, setPendingTaskActivityId] = useState<number | null>(null)

  const handleNavigate = (view: AppView) => {
    // Si navegas desde el menú, no arrastramos una actividad preseleccionada
    setPendingTaskActivityId(null)
    setActiveView(view)
  }

  const handleAddTask = (activity: Activity) => {
    setPendingTaskActivityId(activity.id)
    setActiveView('tasks')
  }

  return (
    <AppLayout activeView={activeView} onNavigate={handleNavigate}>
      {activeView === 'activities' ? (
        <ActivityCatalogView onAddTask={handleAddTask} />
      ) : (
        <TaskCatalogView
          initialActivityId={pendingTaskActivityId}
          onInitialActivityConsumed={() => setPendingTaskActivityId(null)}
        />
      )}
    </AppLayout>
  )
}

export default App
