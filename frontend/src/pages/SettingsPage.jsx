import { motion } from 'framer-motion'
import DashboardLayout from '../components/layout/DashboardLayout'
import ProfileSettingsCard from '../components/settings/ProfileSettingsCard'
import ChangePasswordCard from '../components/settings/ChangePasswordCard'
import ThemePreferenceCard from '../components/settings/ThemePreferenceCard'
import AiConfigurationCard from '../components/settings/AiConfigurationCard'
import NotificationPreferencesCard from '../components/settings/NotificationPreferencesCard'
import SystemInfoCard from '../components/settings/SystemInfoCard'
import AboutApplicationCard from '../components/settings/AboutApplicationCard'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay },
})

export default function SettingsPage() {
  return (
    <DashboardLayout title="Settings">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <motion.div {...fadeUp(0)}><ProfileSettingsCard /></motion.div>
        <motion.div {...fadeUp(0.05)}><ChangePasswordCard /></motion.div>
        <motion.div {...fadeUp(0.1)}><ThemePreferenceCard /></motion.div>
        <motion.div {...fadeUp(0.15)}><AiConfigurationCard /></motion.div>
        <motion.div {...fadeUp(0.2)}><NotificationPreferencesCard /></motion.div>
        <motion.div {...fadeUp(0.25)}><SystemInfoCard /></motion.div>
        <motion.div {...fadeUp(0.3)} className="xl:col-span-2"><AboutApplicationCard /></motion.div>
      </div>
    </DashboardLayout>
  )
}
