// The "label" is shown in the dropdown.
// The "table" MUST exactly match the Supabase table name (case-sensitive).
// Add a new entry here every time you create a new category table.
export const CATEGORIES = [
  { label: 'Funnel',              table: 'Funnel' },
  { label: 'Loop',                table: 'Loop' },
  { label: 'Matrix',              table: 'Matrix' },
  { label: 'Mind Map',            table: 'MindMap' },
  { label: 'n point infographic', table: 'NPointInfographic' },
  { label: 'Organizational Tree', table: 'OrganizationalTree' },
  { label: 'Process & Flow',      table: 'ProcessFlow' },
  { label: 'Steps',               table: 'Steps' },
  { label: 'Timeline',            table: 'Timeline' },
  { label: 'Venn Diagram',        table: 'VennDiagram' },
];

export function tableForCategory(category) {
  const match = CATEGORIES.find((c) => c.label === category);
  return match ? match.table : null;
}

export const PREVIEW_BUCKET = 'template-previews';
export const FILE_BUCKET = 'template-files';