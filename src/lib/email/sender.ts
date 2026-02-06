export interface EmailSender {
  send(params: { to: string; subject: string; html: string }): Promise<void>;
}

export class MockEmailSender implements EmailSender {
  async send(params: { to: string; subject: string; html: string }) {
    console.log('[MockEmail]', params.to, params.subject, params.html.slice(0, 120));
  }
}

export function createEmailSender(): EmailSender {
  return new MockEmailSender();
}
