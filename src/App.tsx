import { AppRouter } from './router'
import { AppProviders } from './store/AppProviders'

function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  )
}

export default App
