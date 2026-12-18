import { AppShell } from "@/components/app-shell";
import { CollectionWorkspace } from "@/components/collection-workspace";
import { HubLanding } from "@/components/hub-landing";
import { SettingsPage } from "@/components/settings-page";
import { Planner } from "@/components/planner";
import { ImportantDatesPage } from "@/components/important-dates";

export default async function RoutedPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = slug.join("/");
  if (path === "schedule" || path === "planner") return <AppShell><Planner /></AppShell>;
  if (path === "important-dates") return <AppShell><ImportantDatesPage /></AppShell>;
  const collectionByPath: Record<string, string> = {
    "goals/life/reading": "books", "goals/life/fitness/weight": "weight", "goals/life/fitness/meals": "meals", "goals/life/fitness/workouts": "workouts", "goals/life/fitness/habits": "habits", "goals/academic/college": "courses", "goals/academic/college/assessments": "assessments", "goals/academic/ml": "mlTopics", "goals/academic/ml/projects": "mlProjects", "goals/academic/ml/resources": "resources", "goals/academic/ml/study": "study", "goals/academic/cp": "problems", "goals/academic/cp/contests": "contests", "diary": "diary", "schedule": "tasks", "goals": "goals", "goals/milestones": "milestones", "schedule/categories": "categories",
  };
  return <AppShell>{path === "settings" ? <SettingsPage /> : collectionByPath[path] ? <CollectionWorkspace collection={collectionByPath[path]} path={path} /> : <HubLanding path={path} />}</AppShell>;
}
