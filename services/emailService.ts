import emailjs from '@emailjs/browser';

// ─────────────────────────────────────────────
//  EmailJS Config — stored in localStorage so
//  the admin can set it once via the UI.
// ─────────────────────────────────────────────

const CONFIG_KEY = 'twinorg_emailjs_config';

export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export const getEmailConfig = (): EmailConfig | null => {
  const raw = localStorage.getItem(CONFIG_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
};

export const saveEmailConfig = (cfg: EmailConfig) => {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
};

export const clearEmailConfig = () => {
  localStorage.removeItem(CONFIG_KEY);
};

// ─────────────────────────────────────────────
//  Send Invite Email via EmailJS
// ─────────────────────────────────────────────

export interface InvitePayload {
  toName: string;
  toEmail: string;
  fromName: string;
  fromEmail: string;
  role: string;
  department: string;
  personalMessage: string;
  inviteLink: string;
}

export const sendInviteEmail = async (payload: InvitePayload): Promise<{ ok: boolean; error?: string }> => {
  const cfg = getEmailConfig();
  if (!cfg || !cfg.serviceId || !cfg.templateId || !cfg.publicKey) {
    return { ok: false, error: 'EmailJS not configured. Please set up your credentials first.' };
  }

  try {
    emailjs.init(cfg.publicKey);

    const templateParams = {
      to_name: payload.toName,
      to_email: payload.toEmail,
      from_name: payload.fromName,
      from_email: payload.fromEmail,
      role: payload.role,
      department: payload.department,
      personal_message: payload.personalMessage || 'No personal message.',
      invite_link: payload.inviteLink,
    };

    await emailjs.send(cfg.serviceId, cfg.templateId, templateParams);
    return { ok: true };
  } catch (err: any) {
    console.error('EmailJS error:', err);
    return {
      ok: false,
      error: err?.text || err?.message || 'Failed to send. Check your EmailJS credentials.',
    };
  }
};
