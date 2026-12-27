import { MobileExperience } from '@bokamoso/mobile-shared'
export default function App() {
  return <MobileExperience variant="explorer" apiUrl={process.env.EXPO_PUBLIC_API_URL} />
}
