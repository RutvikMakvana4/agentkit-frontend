import { getCurrentProject, getProjectTools } from "@/lib/mock-data";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { BackendView } from "@/components/backend/backend-view";

export default async function BackendPage() {
  const project = await getCurrentProject();

  // Shown whenever there are zero connected backends (§8) — Backend is the
  // default landing route, so a brand-new workspace lands here first.
  if (!project) {
    return <OnboardingWizard />;
  }

  const tools = await getProjectTools(project.id);

  return <BackendView project={project} initialTools={tools} />;
}
