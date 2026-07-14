import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { RequireRole } from '@/routes/guards'
import RootRedirect from '@/pages/RootRedirect'
import LoginPage from '@/pages/LoginPage'
import AdminLayout from '@/pages/admin/AdminLayout'
import GroupsPage from '@/pages/admin/GroupsPage'
import TeachersPage from '@/pages/admin/TeachersPage'
import StudentsPage from '@/pages/admin/StudentsPage'
import StatsPage from '@/pages/admin/StatsPage'
import TeacherLayout from '@/pages/teacher/TeacherLayout'
import TeacherIndex from '@/pages/teacher/TeacherIndex'
import AttendanceGridPage from '@/features/attendance/AttendanceGridPage'
import ParentHome from '@/pages/parent/ParentHome'

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <RequireRole role="superadmin">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="groups" replace />} />
          <Route path="groups" element={<GroupsPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="stats" element={<StatsPage />} />
        </Route>
        <Route
          path="/teacher"
          element={
            <RequireRole role="teacher">
              <TeacherLayout />
            </RequireRole>
          }
        >
          <Route index element={<TeacherIndex />} />
          <Route path="groups/:groupId" element={<AttendanceGridPage />} />
        </Route>
        <Route
          path="/parent/*"
          element={
            <RequireRole role="parent">
              <ParentHome />
            </RequireRole>
          }
        />
      </Routes>
      <Toaster />
    </>
  )
}

export default App
