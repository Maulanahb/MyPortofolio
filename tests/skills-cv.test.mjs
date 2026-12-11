import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS, SKILL_GROUPS, SKILL_CONTEXT_NOTES } from '../src/data/projects.ts';
import { TECH_ICONS } from '../src/data/tech-icons.ts';
import { techIconIds } from '../src/data/tech-icon-ids.ts';

const cv = [
  ["Bahasa Pemrograman", ["Java","Python","PHP","JavaScript","TypeScript","Dart"]],
  ["Web Development", ["React","Laravel","Node.js","Express.js","Tailwind CSS","Alpine.js"]],
  ["Mobile Development", ["Flutter","Riverpod"]],
  ["Basis Data", ["PostgreSQL","MySQL","Firebase (Firestore)"]],
  ["Analisis dan Perancangan Sistem", ["PRD","ERD","Perancangan hak akses pengguna","Figma"]],
  ["Analisis Data", ["Power BI"]],
  ["Integrasi API", ["Gemini API","Midtrans"]],
  ["Cloud dan Deployment", ["AWS (Amazon Web Services)","Cloudflare","Google Cloud Run","Docker"]],
  ["Version Control dan CI/CD", ["Git","GitHub Actions"]],
  ["Tools", ["Muse","Hermes"]],
];

test('Website categories and skill names match the approved CV in order', () => {
  assert.deepEqual(SKILL_GROUPS.map(g => [g.title, g.icons.map(s => s.name)]), cv);
});

test('Every skill has one icon, an accessible label, and a project or a context note', () => {
  const skills = SKILL_GROUPS.flatMap(g => g.icons);
  const ids = new Set(skills.map(s => s.iconId));
  assert.equal(ids.size, skills.length);
  for (const {name, iconId} of skills) {
    assert.ok(TECH_ICONS[iconId]?.paths.length, name);
    assert.ok(techIconIds(name).includes(iconId), name);
    assert.ok(PROJECTS.some(p => p.skillIds.includes(iconId)) || SKILL_CONTEXT_NOTES[iconId]?.trim(), name);
  }
  for (const project of PROJECTS)
    for (const id of project.skillIds) assert.ok(ids.has(id), `${project.id}: ${id}`);
});
