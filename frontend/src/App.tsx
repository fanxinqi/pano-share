import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage';
import AlbumsPage from './pages/AlbumsPage';
import AlbumDetailPage from './pages/AlbumDetailPage';
import SharedPage from './pages/SharedPage';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return token ? <>{children}</> : <Navigate to="/auth" />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <AlbumsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/album/:albumId"
            element={
              <PrivateRoute>
                <AlbumDetailPage />
              </PrivateRoute>
            }
          />
          <Route path="/share/:shareToken" element={<SharedPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
