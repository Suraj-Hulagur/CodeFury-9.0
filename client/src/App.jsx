import { BrowserRouter, Route, Routes } from 'react-router'
import AppShell from './components/shell/AppShell'
import Home from './routes/Home'
import Onboarding from './routes/Onboarding'
import Gully from './routes/Gully'
import Simulators from './routes/Simulators'
import MapIndia from './routes/MapIndia'
import SmartDoc from './routes/SmartDoc'
import Voice from './routes/Voice'
import Community from './routes/Community'
import SignDigits from './routes/SignDigits'
import NotFound from './routes/NotFound'

/*
 * One route per feature, each owned by one person (see the Territories table
 * in CLAUDE.md). Every feature has a reachable page from the structure commit
 * onward, so nobody is blocked waiting for someone else's routing.
 *
 * Kaboom (Gully), tesseract.js (Smart Doc), and MediaPipe (Sign Digits) are
 * browser-only and heavy — those routes should switch to React.lazy as soon as
 * their real implementations land, so they never load for a visitor who is
 * only filling in a form.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="gully" element={<Gully />} />
          <Route path="simulators" element={<Simulators />} />
          <Route path="map" element={<MapIndia />} />
          <Route path="smartdoc" element={<SmartDoc />} />
          <Route path="voice" element={<Voice />} />
          <Route path="community" element={<Community />} />
          <Route path="sign" element={<SignDigits />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
