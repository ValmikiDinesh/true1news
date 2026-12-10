import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { safeConnectDB } from "@/lib/db/mongoose";
import { AIPresenter } from "@/models/AIPresenter";
import { AINewsScript } from "@/models/AINewsScript";
import { AIVideoJob } from "@/models/AIVideoJob";
import {
  dispatchAIVideoGeneration,
  getAIProviderStatus,
} from "@/lib/integrations/ai-presenter";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";

const presenterSchema = z.object({
  kind: z.literal("presenter"),
  name: z.string().min(2).max(100),
  personaType: z.enum(["telugu_male", "telugu_female", "english"]),
  language: z.enum(["te", "en"]),
  provider: z.enum(["heygen", "synthesia", "did"]),
  externalAvatarId: z.string().default(""),
  externalVoiceId: z.string().default(""),
  voiceLabel: z.string().default(""),
  authorizationConfirmed: z.boolean().refine((v) => v === true, {
    message: "Authorization for avatar and voice must be confirmed",
  }),
});

const scriptSchema = z.object({
  kind: z.literal("script"),
  title: z.string().min(3).max(200),
  language: z.enum(["te", "en"]),
  scriptText: z.string().min(10),
  pronunciationNotes: z.string().default(""),
  presenterId: z.string().min(1),
});

const jobSchema = z.object({
  kind: z.literal("generate_job"),
  scriptId: z.string().min(1),
});

const reviewJobSchema = z.object({
  kind: z.literal("review_job"),
  jobId: z.string().min(1),
  humanReviewStatus: z.enum(["approved", "rejected"]),
  reviewNote: z.string().default(""),
  publishedYouTubeUrl: z.string().default(""),
});

export async function GET() {
  const auth = await requireApiAuth("ai_presenter:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const [presenters, scripts, jobs] = await Promise.all([
    AIPresenter.find().sort({ createdAt: -1 }).lean(),
    AINewsScript.find().sort({ createdAt: -1 }).limit(50).lean(),
    AIVideoJob.find().sort({ createdAt: -1 }).limit(50).lean(),
  ]);

  return NextResponse.json({
    providers: getAIProviderStatus(),
    presenters,
    scripts,
    jobs,
  });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("ai_presenter:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const body = (await request.json()) as { kind?: string };

  if (body.kind === "presenter") {
    const parsed = presenterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid presenter payload" },
        { status: 400 }
      );
    }
    const slug = `${slugify(parsed.data.name)}-${Date.now().toString(36)}`;
    const presenter = await AIPresenter.create({
      ...parsed.data,
      slug,
      createdBy: auth.user.id,
    });
    await recordAuditLog({
      actor: auth.user,
      action: "ai_presenter.create_presenter",
      resourceType: "ai_presenter",
      resourceId: presenter._id.toString(),
      request,
    });
    return NextResponse.json({ item: presenter }, { status: 201 });
  }

  if (body.kind === "script") {
    const parsed = scriptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid script payload" },
        { status: 400 }
      );
    }
    const script = await AINewsScript.create({
      ...parsed.data,
      createdBy: auth.user.id,
    });
    await recordAuditLog({
      actor: auth.user,
      action: "ai_presenter.create_script",
      resourceType: "ai_news_script",
      resourceId: script._id.toString(),
      request,
    });
    return NextResponse.json({ item: script }, { status: 201 });
  }

  if (body.kind === "generate_job") {
    const parsed = jobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "scriptId is required" }, { status: 400 });
    }
    const script = await AINewsScript.findById(parsed.data.scriptId);
    if (!script) {
      return NextResponse.json({ error: "Script not found" }, { status: 404 });
    }
    const presenter = await AIPresenter.findById(script.presenterId);
    if (!presenter) {
      return NextResponse.json({ error: "Presenter not found" }, { status: 404 });
    }

    const dispatch = await dispatchAIVideoGeneration({
      provider: presenter.provider,
      avatarId: presenter.externalAvatarId,
      voiceId: presenter.externalVoiceId,
      scriptText: script.scriptText,
      title: script.title,
    });

    const job = await AIVideoJob.create({
      scriptId: script._id,
      presenterId: presenter._id,
      provider: presenter.provider,
      externalJobId: dispatch.externalJobId || "",
      generationStatus: dispatch.status,
      providerMessage: dispatch.message,
      humanReviewStatus: "pending",
      aiDisclosed: true,
      createdBy: auth.user.id,
    });

    await recordAuditLog({
      actor: auth.user,
      action: "ai_presenter.dispatch_job",
      resourceType: "ai_video_job",
      resourceId: job._id.toString(),
      details: { status: dispatch.status, configured: dispatch.configured },
      request,
    });

    return NextResponse.json({ item: job, dispatch }, { status: 201 });
  }

  if (body.kind === "review_job") {
    if (!hasPermission(auth.user.roleSlug, "ai_presenter:approve")) {
      return NextResponse.json(
        { error: "Approval permission required to review AI presenter outputs" },
        { status: 403 }
      );
    }
    const parsed = reviewJobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
    }
    const job = await AIVideoJob.findByIdAndUpdate(
      parsed.data.jobId,
      {
        $set: {
          humanReviewStatus: parsed.data.humanReviewStatus,
          reviewNote: parsed.data.reviewNote,
          publishedYouTubeUrl: parsed.data.publishedYouTubeUrl,
          reviewedBy: auth.user.id,
        },
      },
      { returnDocument: "after" }
    );
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    await recordAuditLog({
      actor: auth.user,
      action: "ai_presenter.review_job",
      resourceType: "ai_video_job",
      resourceId: job._id.toString(),
      details: { humanReviewStatus: parsed.data.humanReviewStatus },
      request,
    });
    return NextResponse.json({ item: job });
  }

  return NextResponse.json({ error: "Unsupported operation" }, { status: 400 });
}
