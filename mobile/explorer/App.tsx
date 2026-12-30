import { BokamosoMobileApp } from '@bokamoso/mobile-shared'

export default function App() {
  return <BokamosoMobileApp mode="explorer" apiUrl={process.env.EXPO_PUBLIC_API_URL} />
}
