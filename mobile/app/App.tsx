import { UnifiedBokamosoApp } from '@bokamoso/mobile-shared'
export default function App() {
  return <UnifiedBokamosoApp apiUrl={process.env.EXPO_PUBLIC_API_URL} />
}
