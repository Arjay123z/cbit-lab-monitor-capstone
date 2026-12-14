import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { SessionProvider } from './context/SessionProvider';
import { LabProvider } from './context/LabProvider';
import { RulesProvider } from './context/RulesProvider'
import { ConflictProvider } from './context/ConflictProvider'
import { StudentProvider } from './context/StudentProvider'
import { SubmissionProvider } from './context/SubmissionProvider'
import { AutosaveProvider } from './context/AutosaveProvider'
import { AttendanceProvider } from './context/AttendanceProvider';
import { UnitProvider } from './context/UnitProvider'
import { ReservationProvider } from './context/ReservationProvider'
import { IncidentProvider } from './context/IncidentProvider'
import { InputLockProvider } from './context/InputLockProvider'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <BrowserRouter>
            <LabProvider>
                <ConflictProvider>
                    <RulesProvider>
                        <InputLockProvider>
                            <SessionProvider>
                                <AttendanceProvider>
                                    <UnitProvider>
                                        <ReservationProvider>
                                            <StudentProvider>
                                                <SubmissionProvider>
                                                    <AutosaveProvider>
                                                        <IncidentProvider>                                                        
                                                            <App />
                                                        </IncidentProvider>
                                                    </AutosaveProvider>
                                                </SubmissionProvider>
                                            </StudentProvider>
                                        </ReservationProvider>
                                    </UnitProvider>
                                </AttendanceProvider>
                            </SessionProvider>
                        </InputLockProvider>
                    </RulesProvider>
                </ConflictProvider>
            </LabProvider>
      </BrowserRouter>
  </StrictMode>,
)