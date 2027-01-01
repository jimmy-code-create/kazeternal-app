import { useState } from 'react';
import { Flag, Send } from 'lucide-react';
import { Button, FieldShell, Modal, Textarea } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { getErrorMessage } from '../../lib/utils';

export function ReportModal({
  open, onClose, reportedUserId, conversationId, messageId, name,
}: {
  open: boolean;
  onClose: () => void;
  reportedUserId?: string;
  conversationId?: string;
  messageId?: string;
  name?: string;
}) {
  const { t } = useT();
  const userId = useAuthStore((s) => s.user?.id);
  const [reason, setReason] = useState('harassment');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const reasons = [
    ['harassment', t('report.harassment')], ['spam', t('report.spam')],
    ['inappropriate', t('report.inappropriate')], ['impersonation', t('report.impersonation')], ['other', t('report.other')],
  ];
  const submit = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('reports').insert({
        reporter_id: userId,
        reported_user_id: reportedUserId ?? null,
        conversation_id: conversationId ?? null,
        message_id: messageId ?? null,
        reason,
        details: details.trim().slice(0, 1000),
      });
      if (error) throw error;
      toast(t('report.sent'));
      setDetails('');
      onClose();
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally {
      setLoading(false);
    }
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('report.title')}
      subtitle={t('report.desc')}
      footer={(
        <>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button loading={loading} icon={<Send size={15} />} onClick={() => void submit()}>{t('report.submit')}</Button>
        </>
      )}
    >
      <div className="stack">
        {name && <div className="row report-target"><span className="empty-icon" style={{ width: 36, height: 36, borderRadius: 12 }}><Flag size={17} /></span><b>{name}</b></div>}
        <span className="field-label">{t('report.reason')}</span>
        <div className="choice-list">
          {reasons.map(([value, label]) => (
            <button key={value} type="button" className={`choice-row ${reason === value ? 'is-selected' : ''}`} onClick={() => setReason(value)}>
              <span className="choice-radio" /><span>{label}</span>
            </button>
          ))}
        </div>
        <FieldShell label={t('report.details')} optional={t('common.optional')}>
          <Textarea value={details} onChange={(e) => setDetails(e.target.value)} placeholder={t('report.detailsPlaceholder')} maxLength={1000} />
        </FieldShell>
      </div>
    </Modal>
  );
}
