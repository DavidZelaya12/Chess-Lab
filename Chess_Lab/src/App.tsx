import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { PlaceholderPage } from './pages/PlaceholderPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<PlaceholderPage title="Chess Algorithm Lab" />} />
        <Route path="retos" element={<PlaceholderPage title="Retos" />} />
        <Route path="retos/:problemId" element={<PlaceholderPage title="Problema" />} />
        <Route path="ayuda" element={<PlaceholderPage title="Reglas y diccionario de piezas" />} />
        <Route path="*" element={<PlaceholderPage title="Página no encontrada" />} />
      </Route>
    </Routes>
  )
}
