export type FieldKind = "text" | "textarea" | "number" | "date" | "datetime-local" | "select" | "url" | "tags" | "checkbox";
export type FieldSpec = { key: string; label: string; kind?: FieldKind; options?: string[]; placeholder?: string };
export type CollectionSpec = { title: string; subtitle: string; icon: string; fields: FieldSpec[] };

export const collections: Record<string, CollectionSpec> = {
  goals: { title: "Goals", subtitle: "Small steps, meaningful direction.", icon: "target", fields: [
    { key: "title", label: "Goal", kind: "text" }, { key: "scope", label: "Area", kind: "select", options: ["Life", "Academic", "Other"] }, { key: "description", label: "Description", kind: "textarea" }, { key: "targetDate", label: "Target date", kind: "date" }, { key: "status", label: "Status", kind: "select", options: ["Active", "Paused", "Done"] }, { key: "progress", label: "Progress %", kind: "number" }
  ] },
  books: { title: "Reading", subtitle: "A quiet corner for the books you carry with you.", icon: "book", fields: [
    { key: "title", label: "Title", kind: "text" }, { key: "author", label: "Author" }, { key: "genre", label: "Genre" }, { key: "pages", label: "Pages", kind: "number" }, { key: "status", label: "Status", kind: "select", options: ["Want to read", "Reading", "Read", "Dropped"] }, { key: "rating", label: "Rating / 5", kind: "number" }, { key: "startedOn", label: "Started", kind: "date" }, { key: "finishedOn", label: "Finished", kind: "date" }, { key: "notes", label: "Notes", kind: "textarea" }, { key: "quotes", label: "Favourite quotes", kind: "textarea" }
  ] },
  weight: { title: "Weight log", subtitle: "A trend, not a verdict.", icon: "activity", fields: [
    { key: "title", label: "Weight (kg)", kind: "number" }, { key: "recordDate", label: "Date", kind: "date" }, { key: "note", label: "Note", kind: "textarea" }
  ] },
  meals: { title: "Food log", subtitle: "Notice what nourishes you.", icon: "utensils", fields: [
    { key: "title", label: "Meal", kind: "text" }, { key: "mealType", label: "Meal type", kind: "select", options: ["Breakfast", "Lunch", "Dinner", "Snack"] }, { key: "recordDate", label: "Date", kind: "date" }, { key: "calories", label: "Calories", kind: "number" }, { key: "protein", label: "Protein (g)", kind: "number" }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  workouts: { title: "Workouts", subtitle: "Movement that meets you where you are.", icon: "dumbbell", fields: [
    { key: "title", label: "Workout", kind: "text" }, { key: "recordDate", label: "Date", kind: "date" }, { key: "duration", label: "Duration (min)", kind: "number" }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  habits: { title: "Habits", subtitle: "Gentle consistency, one day at a time.", icon: "sparkles", fields: [
    { key: "title", label: "Habit", kind: "text" }, { key: "area", label: "Area", kind: "text" }, { key: "targetPerWeek", label: "Times per week", kind: "number" }, { key: "status", label: "Status", kind: "select", options: ["Active", "Paused"] }
  ] },
  courses: { title: "College", subtitle: "Keep the semester in view.", icon: "graduation", fields: [
    { key: "title", label: "Course name", kind: "text" }, { key: "code", label: "Course code" }, { key: "semester", label: "Semester" }, { key: "credits", label: "Credits", kind: "number" }, { key: "targetGrade", label: "Target grade" }, { key: "currentGrade", label: "Current grade" }
  ] },
  assessments: { title: "Assessments", subtitle: "Upcoming work, made visible.", icon: "calendar", fields: [
    { key: "title", label: "Assessment", kind: "text" }, { key: "course", label: "Course" }, { key: "type", label: "Type", kind: "select", options: ["Assignment", "Quiz", "Exam", "Project", "Other"] }, { key: "recordDate", label: "Due date", kind: "date" }, { key: "weight", label: "Weight %", kind: "number" }, { key: "score", label: "Score", kind: "number" }, { key: "maxScore", label: "Out of", kind: "number" }, { key: "status", label: "Status", kind: "select", options: ["Upcoming", "Done"] }
  ] },
  study: { title: "Study log", subtitle: "Time invested adds up.", icon: "clock", fields: [
    { key: "title", label: "Study area / course", kind: "text" }, { key: "area", label: "Area", kind: "select", options: ["College", "ML", "CP"] }, { key: "recordDate", label: "Date", kind: "date" }, { key: "minutes", label: "Minutes", kind: "number" }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  mlTopics: { title: "ML roadmap", subtitle: "A path you can shape as you learn.", icon: "brain", fields: [
    { key: "title", label: "Topic", kind: "text" }, { key: "category", label: "Area" }, { key: "status", label: "Status", kind: "select", options: ["To do", "In progress", "Done"] }, { key: "resource", label: "Resource URL", kind: "url" }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  mlProjects: { title: "ML projects", subtitle: "Build, learn, and keep the lessons.", icon: "layers", fields: [
    { key: "title", label: "Project", kind: "text" }, { key: "description", label: "Description", kind: "textarea" }, { key: "repo", label: "Repository URL", kind: "url" }, { key: "status", label: "Status", kind: "select", options: ["Idea", "In progress", "Complete"] }, { key: "learnings", label: "Learnings", kind: "textarea" }
  ] },
  resources: { title: "Reading list", subtitle: "Papers, courses, and useful references.", icon: "library", fields: [
    { key: "title", label: "Title", kind: "text" }, { key: "kind", label: "Type", kind: "select", options: ["Paper", "Course", "Book", "Other"] }, { key: "url", label: "URL", kind: "url" }, { key: "status", label: "Status", kind: "select", options: ["To read", "Reading", "Done"] }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  problems: { title: "CP problems", subtitle: "Practice, patterns, and problems to revisit.", icon: "code", fields: [
    { key: "title", label: "Problem", kind: "text" }, { key: "platform", label: "Platform" }, { key: "url", label: "Problem URL", kind: "url" }, { key: "rating", label: "Rating", kind: "number" }, { key: "tags", label: "Tags", kind: "tags" }, { key: "status", label: "Status", kind: "select", options: ["Solved", "Solved with help", "To revisit"] }, { key: "time", label: "Minutes", kind: "number" }, { key: "recordDate", label: "Date", kind: "date" }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  contests: { title: "Contest log", subtitle: "A record of showing up.", icon: "trophy", fields: [
    { key: "title", label: "Contest", kind: "text" }, { key: "platform", label: "Platform" }, { key: "recordDate", label: "Date", kind: "date" }, { key: "rank", label: "Rank", kind: "number" }, { key: "ratingBefore", label: "Rating before", kind: "number" }, { key: "ratingAfter", label: "Rating after", kind: "number" }, { key: "notes", label: "Notes", kind: "textarea" }
  ] },
  diary: { title: "Diary", subtitle: "A place to put the day down.", icon: "notebook", fields: [
    { key: "title", label: "Title", kind: "text" }, { key: "recordDate", label: "Date", kind: "date" }, { key: "mood", label: "Mood", kind: "select", options: ["😊 Good", "😌 Calm", "😐 Okay", "😔 Low", "😣 Stressed"] }, { key: "tags", label: "Tags", kind: "tags" }, { key: "body", label: "Your entry", kind: "textarea" }
  ] },
  tasks: { title: "Schedule", subtitle: "Make room for what matters today.", icon: "calendar", fields: [
    { key: "title", label: "Task", kind: "text" }, { key: "notes", label: "Notes", kind: "textarea" }, { key: "recordDate", label: "Date", kind: "date" }, { key: "startAt", label: "Start", kind: "datetime-local" }, { key: "endAt", label: "End", kind: "datetime-local" }, { key: "category", label: "Category", kind: "text", placeholder: "Personal, College, ML…" }, { key: "priority", label: "Priority", kind: "select", options: ["Low", "Normal", "High"] }, { key: "estimate", label: "Estimate (min)", kind: "number" }, { key: "status", label: "Status", kind: "select", options: ["To do", "Doing", "Done", "Skipped"] }, { key: "recurrence", label: "Repeat", kind: "select", options: ["Never", "Daily", "Weekdays", "Weekly"] }, { key: "goal", label: "Linked goal" }
  ] },
  milestones: { title: "Milestones", subtitle: "The next markers along the way.", icon: "flag", fields: [
    { key: "title", label: "Milestone", kind: "text" }, { key: "goal", label: "Goal", kind: "text" }, { key: "recordDate", label: "Due date", kind: "date" }, { key: "status", label: "Status", kind: "select", options: ["Upcoming", "Done"] }
  ] },
  categories: { title: "Categories", subtitle: "Make the schedule feel like yours.", icon: "palette", fields: [
    { key: "title", label: "Category", kind: "text" }, { key: "color", label: "Color", kind: "text", placeholder: "#87977f" }, { key: "icon", label: "Icon" }
  ] },
};
