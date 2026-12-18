import type { Collaborator, Project } from '../types';

export const presencePalette = [
  '#F87171', '#FB923C', '#FBBF24', '#A3E635', '#4ADE80', '#2DD4BF',
  '#22D3EE', '#60A5FA', '#A78BFA', '#E879F9', '#F472B6', '#CBD5E1',
];

export const demoPeople: Collaborator[] = [
  { id: 'alex', name: 'Alex Kim', initials: 'AK', color: presencePalette[1], role: 'Editor', speaking: true },
  { id: 'priya', name: 'Priya Shah', initials: 'PS', color: presencePalette[8], role: 'Editor' },
  { id: 'sam', name: 'Sam Jones', initials: 'SJ', color: presencePalette[4], role: 'Editor', muted: true },
  { id: 'mei', name: 'Mei Lin', initials: 'ML', color: presencePalette[5], role: 'Viewer' },
  { id: 'dev', name: 'Dev Rao', initials: 'DR', color: presencePalette[9], role: 'Viewer' },
];

const starterFiles = {
  'src/index.js': `import { createServer } from "http";\nimport { sync } from "./sync.js";\n\nconst room = sync.join("standup");\n\nroom.on("cursor", (user) => {\n  render(user.name, user.pos);\n});\n\nexport function run(code) {\n  return room.exec(code, {\n    timeout: 10_000,\n  });\n}\n\n// everyone sees the output\n`,
  'src/server.js': `import { createServer } from 'node:http';\n\nconst server = createServer((req, res) => {\n  res.end('Hello from CollabX');\n});\n\nserver.listen(3000);\n`,
  'src/sync.js': `export const sync = {\n  join(roomId) {\n    return {\n      on(event, handler) {\n        console.log('listening:', event);\n      },\n      exec(code, options) {\n        return { code, options };\n      },\n    };\n  },\n};\n`,
  'package.json': `{"name":"collabx-room","private":true,"type":"module"}`,
};

const makeProject = (id: string, name: string, language: Project['language'], visibility: Project['visibility'], owner: Project['owner'], count: number, ageHours: number): Project => ({
  id,
  name,
  language,
  visibility,
  owner,
  role: owner === 'me' ? 'Owner' : 'Editor',
  updatedAt: Date.now() - ageHours * 60 * 60 * 1000,
  collaborators: demoPeople.slice(0, Math.max(1, Math.min(count, demoPeople.length))),
  files: { ...starterFiles },
});

export const initialProjects: Project[] = [
  makeProject('prj-api-gateway', 'api-gateway', 'TypeScript', 'Private', 'me', 4, 0.3),
  makeProject('prj-algo-practice', 'algo-practice', 'C++', 'Link', 'me', 3, 1.5),
  makeProject('prj-chat-app', 'chat-app', 'JavaScript', 'Public', 'shared', 5, 4),
  makeProject('prj-dsa-sprint', 'dsa-sprint', 'C++', 'Private', 'me', 2, 8),
  makeProject('prj-hello-world', 'hello-world', 'JavaScript', 'Public', 'me', 3, 13),
  makeProject('prj-lab-assignment', 'lab-assignment', 'Python', 'Link', 'shared', 4, 21),
  makeProject('prj-portfolio-site', 'portfolio-site', 'TypeScript', 'Private', 'me', 1, 26),
  makeProject('prj-todo-express', 'todo-express', 'JavaScript', 'Public', 'shared', 3, 39),
  makeProject('prj-ml-notes', 'ml-notes', 'Python', 'Private', 'me', 2, 52),
  makeProject('prj-sorting-visualizer', 'sorting-visualizer', 'TypeScript', 'Public', 'me', 4, 72),
  makeProject('prj-react-playground', 'react-playground', 'TypeScript', 'Link', 'me', 5, 88),
  makeProject('prj-graph-lab', 'graph-lab', 'C++', 'Private', 'shared', 2, 104),
  makeProject('prj-compiler-toy', 'compiler-toy', 'Java', 'Public', 'me', 3, 130),
  makeProject('prj-study-group', 'study-group', 'Python', 'Public', 'shared', 4, 160),
];
