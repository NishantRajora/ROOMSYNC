import { RoommatePact } from '../types';

export type PactDocumentContent = Omit<RoommatePact, 'documentText' | 'sha256Hash'>;

export const buildPactDocumentText = (pact: PactDocumentContent): string =>
  JSON.stringify(
    {
      id: pact.id,
      title: pact.title,
      address: pact.address,
      createdAt: pact.createdAt,
      flatmates: pact.flatmates.map((flatmate) => ({
        userId: flatmate.userId || null,
        name: flatmate.name,
        email: flatmate.email,
        upi: flatmate.upi,
        phone: flatmate.phone,
        signed: flatmate.signed,
        signedAt: flatmate.signedAt || null,
        signatureText: flatmate.signatureText || null,
      })),
      quietHours: pact.quietHours,
      choreSchedule: pact.choreSchedule,
      guestPolicy: pact.guestPolicy,
      depositSplit: pact.depositSplit,
      status: pact.status,
    },
    null,
    2
  );
