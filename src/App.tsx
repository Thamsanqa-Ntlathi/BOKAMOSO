import { lazy, Suspense, useState } from 'react'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import BokamosoAccordion from '@/components/BokamosoAccordion'
import SpiralGallery from '@/components/SpiralGallery'
import Wizard from '@/components/Wizard'
import { HowItWorks, Footer } from '@/components/Sections'
import { useProfile } from '@/hooks/useProfile'
import { usePlanner } from '@/hooks/usePlanner'
import { UNIVERSITY_MAP } from '@/data/universities'
import AccountControls from '@/components/AccountControls'
import AccountSyncNotice from '@/components/AccountSyncNotice'

const Results = lazy(() => import('@/components/Results'))
const ChatDrawer = lazy(() => import('@/components/ChatDrawer'))
const NscEstimator = lazy(() => import('@/components/NscEstimator'))
const CareerExplorer = lazy(() => import('@/components/CareerExplorer'))
const TvetSection = lazy(() => import('@/components/TvetSection'))
const PlanningWorkspace = lazy(() => import('@/components/PlanningWorkspace'))

const DEFAULT_SELECTED = ['uct', 'wits', 'up', 'uj', 'ukzn', 'nwu', 'uwc', 'maties', 'ufs', 'ru', 'wsu', 'univen']
const SectionFallback = () => <p className="mx-auto max-w-6xl px-5 py-8 text-sm" style={{ color: 'var(--ok-ink-soft)' }} aria-live="polite">Loading planning toolsâ€¦</p>

export default function App({ storageScope = 'guest' }: { storageScope?: string }) {
  const { profile, update, reset, replace } = useProfile(storageScope)
  const planner = usePlann¶»§q«^