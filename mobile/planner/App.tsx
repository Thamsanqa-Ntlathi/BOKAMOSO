import { BokamosoMobileApp } from '@bokamoso/mobile-shared'

export default function App() {
  return <BokamosoMobileApp mode="planner" apiUrl={process.env.EXPO_PUBLIC_API_URL} />
}
