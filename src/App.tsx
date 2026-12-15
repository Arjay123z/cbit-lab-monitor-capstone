import { Routes, Route, Navigate } from "react-router-dom";
import InstructorLayout from "./components/InstructorLayout";
import InstructorLogin from "./pages/instructor/InstructorLogin";
import InstructorRegister from "./pages/instructor/InstructorRegister";
import Dashboard from "./pages/instructor/Dashboard";
import ClassSelection from "./pages/instructor/ClassSelection";
import Sessions from "./pages/instructor/Sessions";
import Classes from "./pages/instructor/Classes";
import StudentAccounts from "./pages/instructor/StudentAccounts";
import ActivityDistribution from "./pages/instructor/ActivityDistribution";
import ApplicationRules from "./pages/instructor/ApplicationRules";
import Notifications from "./pages/instructor/Notifications";
import Submissions from "./pages/instructor/Submissions";
import EventRecords from "./pages/instructor/EventRecords";
import SignedOut from "./pages/instructor/SignedOut";
import StudentLayout from "./components/student/StudentLayout";
import StudentHome from "./pages/student/StudentHome";
import StudentSignIn from "./pages/student/StudentSignIn";
import Materials from "./pages/student/Materials";
import SubmitWork from "./pages/student/SubmitWork";
import StudentDesktop from './pages/student/StudentDesktop'
import WebsiteBlocked from './pages/student/WebsiteBlocked'
import FreezeMode from './pages/student/FreezeMode'
import ServerUnavailable from './pages/student/ServerUnavailable'
import Reconnected from './pages/student/Reconnected'
import Autosave from './pages/student/Autosave'
import ExamWorkspace from './pages/student/ExamWorkspace'
import Attendance from "./pages/instructor/Attendance";
import Units from "./pages/instructor/Units";
import Schedule from "./pages/instructor/Schedule";
import Incidents from "./pages/instructor/Incidents";
import ReportProblem from './pages/student/ReportProblem'
import TimeUp from './pages/student/TimeUp'
import Reports from "./pages/instructor/Reports";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/instructor/login" />} />
      <Route path="/instructor/login" element={<InstructorLogin />} />
      <Route path="/instructor/register" element={<InstructorRegister />} />
      <Route path="/instructor/select-class" element={<ClassSelection />} />
      <Route path="/instructor/signed-out" element={<SignedOut />} />
      

      <Route element={<InstructorLayout />}>
        <Route path="/instructor/dashboard" element={<Dashboard />} />
        <Route path="/instructor/classes" element={<Classes />} />
        <Route path="/instructor/sessions" element={<Sessions />} />
        <Route path="/instructor/students" element={<StudentAccounts />} />
        <Route path="/instructor/distribution" element={<ActivityDistribution />} />
        <Route path="/instructor/rules" element={<ApplicationRules />} />
        <Route path="/instructor/notifications" element={<Notifications />} />
        <Route path="/instructor/submissions" element={<Submissions />} />
        <Route path="/instructor/incidents" element={<Incidents />} />
        <Route path="/instructor/events" element={<EventRecords />} />
        <Route path="/instructor/reports" element={<Reports />} />
        <Route path="/instructor/attendance" element={<Attendance />} />
        <Route path="/instructor/units" element={<Units />} />
        <Route path="/instructor/schedule" element={<Schedule />} />
      </Route>

      <Route path="/student/desktop" element={<StudentDesktop />} />
      <Route path="/student/website-blocked" element={<WebsiteBlocked />} />

      <Route element={<StudentLayout />}>
        <Route path="/student" element={<StudentHome />} />
        <Route path="/student/sign-in" element={<StudentSignIn />} />
        <Route path="/student/materials" element={<Materials />} />
        <Route path="/student/submit" element={<SubmitWork />} />
        <Route path="/student/autosave" element={<Autosave />} />
        <Route path="/student/time-up" element={<TimeUp />} />
        <Route path="/student/report" element={<ReportProblem />} />
        <Route path="/student/exam" element={<ExamWorkspace />} />
        <Route path="/student/freeze" element={<FreezeMode />} />
        <Route path="/student/server-unavailable" element={<ServerUnavailable />} />
        <Route path="/student/reconnected" element={<Reconnected />} />
      </Route>
    </Routes>
  );
}

export default App;