import { TrustBreakdown, TrustSignal } from '../types';

export const SCAM_KEYWORDS = [
  'token before visiting',
  'token amount before',
  'pay advance to see',
  'gate pass fee',
  'owner out of station',
  'defense officer transfer',
  'army courier',
  'no agreement needed',
  'send money to confirm booking',
  'urgent booking token',
  'whatsapp payment',
];

export function analyzeListingTrust(
  rent: number,
  locality: string,
  description: string,
  landlordVerified: boolean,
  hasDuplicateImageCheck: boolean = false
): { trustScore: number; breakdown: TrustBreakdown } {
  void rent;
  void locality;
  void landlordVerified;

  const signals: TrustSignal[] = [
    {
      name: 'Identity not independently verified',
      passed: false,
      scoreImpact: 0,
      description: 'RoomSync has not independently verified the landlord or property documents.',
    },
    {
      name: 'Market pricing not assessed',
      passed: false,
      scoreImpact: 0,
      description: 'No independently sourced, current rent benchmark is available for this listing.',
    },
  ];
  const lowerDesc = description.toLowerCase();
  const detectedScamKeywords = SCAM_KEYWORDS.filter((keyword) => lowerDesc.includes(keyword));
  let score = 50;

  if (detectedScamKeywords.length === 0) {
    signals.push({
      name: 'No known scam phrases detected',
      passed: false,
      scoreImpact: 0,
      description: 'This limited keyword scan is not proof that a listing or its owner is trustworthy.',
    });
  } else {
    score -= 25;
    signals.push({
      name: 'High-risk wording detected',
      passed: false,
      scoreImpact: -25,
      description: `Contains potentially risky phrases: "${detectedScamKeywords.slice(0, 2).join('", "')}". Never pay before independently verifying the property.`,
    });
  }

  if (hasDuplicateImageCheck) {
    score -= 25;
    signals.push({
      name: 'Duplicate or stock photo detected',
      passed: false,
      scoreImpact: -25,
      description: 'Request current, original property photos and verify the property in person.',
    });
  } else {
    signals.push({
      name: 'Photo authenticity not checked',
      passed: false,
      scoreImpact: 0,
      description: 'RoomSync has not checked whether listing photos are current or authentic.',
    });
  }

  return {
    trustScore: Math.max(0, Math.min(50, score)),
    breakdown: {
      landlordVerified: false,
      rentVsMedianPercent: 0,
      scamLanguageDetected: detectedScamKeywords.length > 0,
      scamKeywordsFound: detectedScamKeywords,
      imageDuplicateFound: hasDuplicateImageCheck,
      signals,
    },
  };
}
