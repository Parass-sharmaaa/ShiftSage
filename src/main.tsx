
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { OvertimeProvider } from './contexts/overtime/overtime'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <AuthProvider>
      <OvertimeProvider>
        <App />
      </OvertimeProvider>
    </AuthProvider>
  </BrowserRouter>
);
