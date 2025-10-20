import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { Layout } from '@/components/Layout';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuthStore } from '@/store/auth';
import Home from '@/pages/Home';
import Cadastro from '@/pages/Cadastro';
import LoginUsuario from '@/pages/LoginUsuario';
import LoginEspecialista from '@/pages/LoginEspecialista';
import Triagem from '@/pages/Triagem';
import MeusResultados from '@/pages/MeusResultados';
import PainelEspecialista from '@/pages/PainelEspecialista';
import ListaTestesEspecialista from '@/pages/ListaTestesEspecialista';
import Importar from '@/pages/Importar';
import Dashboards from '@/pages/Dashboards';
import NotFound from '@/pages/NotFound';

const queryClient = new QueryClient();

function App() {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Rotas públicas */}
            <Route path="/" element={<Home />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/login-usuario" element={<LoginUsuario />} />
            <Route path="/login-especialista" element={<LoginEspecialista />} />

            {/* Rotas protegidas - Usuário */}
            <Route
              path="/triagem"
              element={
                <RequireAuth role="usuario">
                  <Triagem />
                </RequireAuth>
              }
            />
            <Route
              path="/meus-testes"
              element={
                <RequireAuth role="usuario">
                  <MeusResultados />
                </RequireAuth>
              }
            />
            <Route
              path="/importar"
              element={
                <RequireAuth role="usuario">
                  <Importar />
                </RequireAuth>
              }
            />
            <Route
              path="/dashboards"
              element={
                <RequireAuth role="usuario">
                  <Dashboards />
                </RequireAuth>
              }
            />

            {/* Rotas protegidas - Especialista */}
            <Route
              path="/especialista"
              element={
                <RequireAuth role="especialista">
                  <PainelEspecialista />
                </RequireAuth>
              }
            />
            <Route
              path="/especialista/testes"
              element={
                <RequireAuth role="especialista">
                  <ListaTestesEspecialista />
                </RequireAuth>
              }
            />
            <Route
              path="/especialista/importar"
              element={
                <RequireAuth role="especialista">
                  <Importar />
                </RequireAuth>
              }
            />
            <Route
              path="/especialista/dashboards"
              element={
                <RequireAuth role="especialista">
                  <Dashboards />
                </RequireAuth>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
