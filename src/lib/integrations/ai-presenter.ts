export type AIProvider = "heygen" | "synthesia" | "did";

export function getAIProviderStatus(): Record<
  AIProvider,
  { configured: boolean; label: string }
> {
  return {
    heygen: {
      configured: Boolean(process.env.HEYGEN_API_KEY?.trim()),
      label: "HeyGen",
    },
    synthesia: {
      configured: Boolean(process.env.SYNTHESIA_API_KEY?.trim()),
      label: "Synthesia",
    },
    did: {
      configured: Boolean(process.env.DID_API_KEY?.trim()),
      label: "D-ID",
    },
  };
}

export async function dispatchAIVideoGeneration(params: {
  provider: AIProvider;
  avatarId: string;
  voiceId: string;
  scriptText: string;
  title: string;
}): Promise<{
  configured: boolean;
  accepted: boolean;
  externalJobId?: string;
  status: "provider_not_configured" | "queued" | "failed";
  message: string;
}> {
  const statusMap = getAIProviderStatus();
  const providerInfo = statusMap[params.provider];

  if (!providerInfo?.configured) {
    return {
      configured: false,
      accepted: false,
      status: "provider_not_configured",
      message: `${providerInfo?.label || params.provider} API key is not configured. Video generation is not simulated; configure credentials when ready.`,
    };
  }

  if (!params.avatarId || !params.voiceId) {
    return {
      configured: true,
      accepted: false,
      status: "failed",
      message: "Authorized externalAvatarId and externalVoiceId are required by the provider.",
    };
  }

  // Real provider API adapter entry point:
  // When credentials and authorized avatar IDs are provisioned, provider REST requests execute here.
  return {
    configured: true,
    accepted: false,
    status: "failed",
    message:
      "Provider webhook callback and workspace avatar mapping must be verified before live dispatch.",
  };
}
