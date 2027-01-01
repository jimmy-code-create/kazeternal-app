import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Camera, Check, ImagePlus, Sparkles } from 'lucide-react';
import { Brand } from '../../components/Brand';
import { Avatar, Button, FieldShell, Input, Spinner } from '../../components/ui';
import { useAuthStore } from '../../stores/auth';
import { useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { getErrorMessage } from '../../lib/utils';
import { uploadMedia } from '../../lib/upload';
import { isAnniversaryDateValid } from '../../lib/onboarding';

const TOTAL_STEPS = 3;

function todayInputValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function OnboardingPage() {
  const { t } = useT();
  const navigate = useNavigate();
  const { profile, completeOnboarding } = useAuthStore();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '');
  const [anniversary, setAnniversary] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  if (!profile) return null;

  const pickAvatar = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast(t('errors.upload'), 'error');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const url = await uploadMedia(file, profile.id, 'avatars', file.name);
      setAvatarUrl(url);
    } catch (err) {
      const msg = getErrorMessage(err, t('errors.upload'));
      toast(/larger than 25 MB/i.test(msg) ? t('errors.fileTooLarge') : /empty/i.test(msg) ? t('errors.upload') : msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const next = () => {
    setError('');
    if (step === 0) {
      if (!displayName.trim()) {
        setError(t('errors.required'));
        return;
      }
      setStep(1);
      return;
    }
    if (step === 1) {
      setStep(2);
    }
  };

  const submit = async () => {
    setError('');
    if (!displayName.trim()) {
      setError(t('errors.required'));
      setStep(0);
      return;
    }
    if (!anniversary) {
      setError(t('errors.required'));
      return;
    }
    if (!isAnniversaryDateValid(anniversary)) {
      setError(t('onboarding.invalidDate'));
      return;
    }
    setSaving(true);
    try {
      await completeOnboarding({
        display_name: displayName.trim(),
        avatar_url: avatarUrl.trim() || null,
        anniversary_date: anniversary,
      });
      toast(t('onboarding.saved'));
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, t('errors.generic')));
    } finally {
      setSaving(false);
    }
  };

  const maxDate = todayInputValue();

  return (
    <div className="onboarding-screen">
      <div className="onboarding-card card card-pad">
        <header className="onboarding-head">
          <Brand size="sm" tagline />
          <span className="onboarding-step">{t('onboarding.step', { current: step + 1 })}</span>
        </header>
        <div className="onboarding-progress" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <i key={i} className={i <= step ? 'is-active' : ''} />
          ))}
        </div>

        <div className="onboarding-copy">
          <span className="welcome-tagline"><Sparkles size={13} /> {t('onboarding.welcome')}</span>
          <h1>
            {step === 0 ? t('onboarding.nameTitle') : step === 1 ? t('onboarding.avatarTitle') : t('onboarding.dateTitle')}
          </h1>
          <p>
            {step === 0 ? t('onboarding.nameBody') : step === 1 ? t('onboarding.avatarBody') : t('onboarding.dateBody')}
          </p>
        </div>

        {error && <div className="form-error" role="alert">{error}</div>}

        <form
          className="onboarding-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (saving || uploading) return;
            if (step < TOTAL_STEPS - 1) next();
            else void submit();
          }}
        >
          {step === 0 && (
            <FieldShell label={t('auth.displayName')} hint={t('onboarding.nameHint')}>
              <Input
                value={displayName}
                onChange={(e) => { setDisplayName(e.target.value); setError(''); }}
                maxLength={40}
                placeholder={t('onboarding.namePlaceholder')}
                autoFocus
                autoComplete="name"
              />
            </FieldShell>
          )}

          {step === 1 && (
            <div className="onboarding-avatar-step">
              <div className="avatar-edit-wrap">
                <Avatar name={displayName || profile.display_name || 'K'} src={avatarUrl || null} size={104} />
                <button
                  type="button"
                  className="avatar-edit-btn"
                  aria-label={t('profile.changeAvatar')}
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? <Spinner size={15} /> : <Camera size={16} />}
                </button>
              </div>
              <Button
                variant="secondary"
                icon={<ImagePlus size={16} />}
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {t('onboarding.avatarUpload')}
              </Button>
              <p className="form-note onboarding-avatar-note">{t('onboarding.avatarOptional')}</p>
              <p className="small faint onboarding-avatar-note">{t('profile.avatarHint')}</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={(e) => { void pickAvatar(e.target.files?.[0]); e.target.value = ''; }}
              />
            </div>
          )}

          {step === 2 && (
            <FieldShell label={t('onboarding.dateLabel')} hint={t('onboarding.dateHint')}>
              <Input
                type="date"
                value={anniversary}
                max={maxDate}
                min="1900-01-01"
                onChange={(e) => { setAnniversary(e.target.value); setError(''); }}
                autoFocus
              />
            </FieldShell>
          )}

          <div className="onboarding-actions">
            {step > 0 ? (
              <Button
                variant="ghost"
                icon={<ArrowLeft size={16} />}
                disabled={saving || uploading}
                onClick={() => { setError(''); setStep((s) => Math.max(0, s - 1)); }}
              >
                {t('common.back')}
              </Button>
            ) : <span />}
            <Button
              type="submit"
              loading={saving}
              disabled={uploading}
              icon={step === TOTAL_STEPS - 1 ? <Check size={16} /> : <ArrowRight size={16} />}
            >
              {step === TOTAL_STEPS - 1 ? t('onboarding.finish') : t('auth.onboardingNext')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
