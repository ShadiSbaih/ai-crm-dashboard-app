import {
  AccountCard,
  AiIntegrationCard,
  ProfileCard,
  SecurityCard,
} from './components/SettingsCards';

import { PageHeader } from '../../shared/common/PageHeader';
import { useAuth } from '../auth/AuthContext';

/* ── Page root ──────────────────────────────────────────────────── */
export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Settings" subtitle="Manage your account and integrations." />

      <ProfileCard user={user} updateUser={updateUser} />
      <SecurityCard />
      <AiIntegrationCard />
      <AccountCard user={user} logout={logout} />
    </div>
  );
}
