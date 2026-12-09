import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@anatomy-ai/i18n';
import { MainLayout } from './components/layout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { SystemsPage } from './pages/SystemsPage';
import { TopicsPage } from './pages/TopicsPage';
import { TopicDetailPage } from './pages/TopicDetailPage';
import { SearchPage } from './pages/SearchPage';
import { ProgressPage } from './pages/ProgressPage';
import { AnatomyExplorerPage } from './pages/AnatomyExplorerPage';
import { VideoLessonsPage } from './pages/VideoLessonsPage';
import { VideoLessonPage } from './pages/VideoLessonPage';
import { AdminTopicsPage } from './pages/admin/AdminTopicsPage';
import { AdminTopicEditorPage } from './pages/admin/AdminTopicEditorPage';
import { AdminTopicPreviewPage } from './pages/admin/AdminTopicPreviewPage';
import { AdminLessonEditorPage } from './pages/admin/AdminLessonEditorPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout tone="student">
                    <DashboardPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            {/* Phase 2B: Anatomy Learning Pages */}
            <Route
              path="/anatomy/systems"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <SystemsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/anatomy/systems/:slug"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <TopicsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/anatomy/topics"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <TopicsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/anatomy/topics/:slug"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <TopicDetailPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/anatomy/search"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <SearchPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/anatomy/progress"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ProgressPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            {/* Video learning library */}
            <Route
              path="/anatomy/videos"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <VideoLessonsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/anatomy/videos/:slug"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <VideoLessonPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            {/* Administrator topic management — ADMIN / SUPER_ADMIN only */}
            <Route
              path="/admin/topics"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminTopicsPage />
                  </MainLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/topics/new"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminTopicEditorPage />
                  </MainLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/topics/:topicId/edit"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminTopicEditorPage />
                  </MainLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/topics/:topicId/lesson"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminLessonEditorPage />
                  </MainLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/topics/:topicId/preview"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminTopicPreviewPage />
                  </MainLayout>
                </AdminRoute>
              }
            />

            {/* 3D Anatomy Explorer — one protected route family for every system */}
            <Route
              path="/anatomy/explorer/:slug"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <AnatomyExplorerPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route path="/anatomy/explorer" element={<Navigate to="/anatomy/explorer/heart" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </I18nextProvider>
    </QueryClientProvider>
  );
}

export default App;
