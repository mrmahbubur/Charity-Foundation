import { z } from 'zod';

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const safeHttpUrlSchema = z
  .string()
  .trim()
  .min(8)
  .max(500)
  .refine(isSafeHttpUrl, { message: 'Must be a valid http(s) URL' });

const safeLogoStringSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine(
    (val) =>
      val.startsWith('./') ||
      val.startsWith('/logo') ||
      isSafeHttpUrl(val),
    { message: 'Invalid logo path or URL' }
  );

export const vaultAuthSchema = z.object({
  passphrase: z.string().trim().min(1, 'Access key is required').max(200),
});

export const vaultSetupSchema = z.object({
  passphrase: z
    .string()
    .trim()
    .min(8, 'Access key must be at least 8 characters')
    .max(200),
});

export const vaultRotateKeySchema = z.object({
  currentKey: z.string().min(1, 'Current access key is required').max(200),
  newKey: z
    .string()
    .trim()
    .min(8, 'New access key must be at least 8 characters')
    .max(200),
});

export const clickEventSchema = z.object({
  source: z.string().max(64).optional(),
  linkNumber: z.coerce.number().int().min(1).max(100).optional(),
});

export const logoUploadSchema = z.object({
  logoDataUrl: z
    .string()
    .min(1, 'logoDataUrl is required')
    .max(4 * 1024 * 1024, 'Image payload exceeds maximum allowed size')
    .refine(
      (val) =>
        /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(val) ||
        safeLogoStringSchema.safeParse(val).success,
      { message: 'Only PNG, JPEG, or WebP images or valid logo URLs are allowed' }
    ),
});

export const announcementSlideSchema = z.object({
  id: z.string().trim().min(1).max(64),
  badge: z.string().trim().max(80),
  title: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(600),
  actionText: z.string().trim().max(80),
  active: z.boolean(),
});

export const announcementsUpdateSchema = z.object({
  announcements: z.array(announcementSlideSchema).max(20),
});

export const urgentNoticeBodySchema = z.object({
  urgentNotice: z.object({
    enabled: z.boolean().optional(),
    badge: z.string().trim().max(80).optional(),
    headline: z.string().trim().max(200).optional(),
    description: z.string().trim().max(600).optional(),
    ctaText: z.string().trim().max(80).optional(),
    severity: z.enum(['high', 'critical', 'info']).optional(),
  }),
});

export const autoToggleSchema = z.object({
  enabled: z.boolean().optional(),
  autoSupporterIncrement: z.boolean().optional(),
  intervalSec: z.number().int().min(2).max(60).optional(),
});

export const brainUpdateSchema = z.object({
  enabled: z.boolean().optional(),
  persuasionMode: z.enum(['goal-gradient', 'empathy', 'urgency', 'social-proof']).optional(),
  dailyGoalClicks: z.number().int().min(10).max(1000000).optional(),
  todayClicks: z.number().int().min(0).max(1000000).optional(),
  clickImpactUnit: z.string().trim().max(100).optional(),
  activeHeadline: z.string().trim().max(240).optional(),
  activeSubtext: z.string().trim().max(400).optional(),
  activeCtaLabel: z.string().trim().max(80).optional(),
  floatingNudge: z
    .object({
      enabled: z.boolean().optional(),
      delaySeconds: z.number().int().min(1).max(120).optional(),
      badge: z.string().trim().max(80).optional(),
      headline: z.string().trim().max(180).optional(),
      message: z.string().trim().max(400).optional(),
      ctaLabel: z.string().trim().max(80).optional(),
    })
    .optional(),
  sponsorLinks: z.array(safeHttpUrlSchema).min(1).max(50).optional(),
});

export const knowledgeFaqSchema = z.object({
  id: z.string().trim().min(1).max(64),
  category: z.string().trim().max(80),
  question: z.string().trim().min(1).max(240),
  answer: z.string().trim().min(1).max(1000),
  ctaText: z.string().trim().max(80),
  active: z.boolean(),
});

export const knowledgeUpdateSchema = z.object({
  missionBrief: z.string().trim().max(800).optional(),
  howItWorksSummary: z.string().trim().max(800).optional(),
  transparencyNote: z.string().trim().max(800).optional(),
  faqs: z.array(knowledgeFaqSchema).max(30).optional(),
});

export const brainPulseSchema = z.object({
  location: z.string().trim().max(80).optional(),
  actionText: z.string().trim().max(180).optional(),
  impactText: z.string().trim().max(80).optional(),
  bumpClicks: z.number().int().min(0).max(25).optional(),
});

export const contentUpdateSchema = z.object({
  foundationInfo: z
    .object({
      name: z.string().trim().min(1).max(140).optional(),
      shortName: z.string().trim().min(1).max(80).optional(),
      logo: safeLogoStringSchema.optional(),
      parentOrg: z.string().trim().max(140).optional(),
      motto: z.string().trim().max(140).optional(),
      secondaryMotto: z.string().trim().max(140).optional(),
      mission: z.string().trim().max(800).optional(),
    })
    .optional(),
  urgentNotice: urgentNoticeBodySchema.shape.urgentNotice.optional(),
  announcements: z.array(announcementSlideSchema).max(20).optional(),
  impactMetrics: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        label: z.string().trim().min(1).max(120),
        value: z.string().trim().min(1).max(80),
        detail: z.string().trim().max(240),
      })
    )
    .max(12)
    .optional(),
  donationStats: z
    .object({
      totalSupporters: z.number().int().min(0).max(100000000).optional(),
      totalRaisedBDT: z.number().min(0).max(1000000000).optional(),
      lastSupporterName: z.string().trim().max(120).optional(),
      lastDonationTime: z.string().trim().max(64).optional(),
    })
    .optional(),
  futureProject: z
    .object({
      status: z.string().trim().max(140).optional(),
      launchPhase: z.string().trim().max(140).optional(),
      targetLaunchYear: z.string().trim().max(80).optional(),
      backer: z.string().trim().max(80).optional(),
      notice: z.string().trim().max(500).optional(),
    })
    .optional(),
  automaticSystem: z
    .object({
      enabled: z.boolean().optional(),
      autoSupporterIncrement: z.boolean().optional(),
      supporterIncrementIntervalSec: z.number().int().min(2).max(60).optional(),
      autoTickerSync: z.boolean().optional(),
      syncIntervalSec: z.number().int().min(2).max(60).optional(),
    })
    .optional(),
});

export function formatZodError(err: z.ZodError): string {
  const first = err.issues[0];
  if (!first) return 'Invalid input payload';
  const field = first.path.length > 0 ? `${first.path.join('.')}: ` : '';
  return `${field}${first.message}`;
}
