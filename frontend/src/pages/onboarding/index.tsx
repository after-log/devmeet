import { Navigate, useNavigate } from 'react-router-dom';
import OnboardingForm from './components/OnboardingForm';
import ProfileBuilt from './components/ProfileBuilt';
import SignupWelcome from './components/SignupWelcome';
import { useOnboarding } from './hooks/useOnboarding';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, name, showWelcome, dismissWelcome, built, formProps } =
    useOnboarding();
  if (!user) return <Navigate to="/" replace />;
  if (showWelcome)
    return <SignupWelcome name={name} onContinue={dismissWelcome} />;
  if (built)
    return (
      <ProfileBuilt profile={built} onContinue={() => navigate('/today')} />
    );
  if (user.profile && !formProps.isPending)
    return <Navigate to="/me/edit" replace />;
  return <OnboardingForm {...formProps} />;
}
