const Database = require("better-sqlite3");
const path = require("path");
require("dotenv").config();

const dbPath = path.resolve(process.env.DB_PATH || "./portfolio.db");
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");

// ── Schema ──────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL,
    image_url   TEXT    DEFAULT '',
    tech_stack  TEXT    DEFAULT '',
    live_url    TEXT    DEFAULT '',
    github_url  TEXT    DEFAULT '',
    category    TEXT    DEFAULT 'web',
    featured    INTEGER DEFAULT 0,
    sort_order  INTEGER DEFAULT 0,
    created_at  TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS skills (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    category   TEXT    DEFAULT 'frontend',
    level      INTEGER DEFAULT 80,
    icon_class TEXT    DEFAULT '',
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL,
    subject    TEXT    DEFAULT '',
    message    TEXT    NOT NULL,
    is_read    INTEGER DEFAULT 0,
    created_at TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS profile (
    id        INTEGER PRIMARY KEY CHECK (id = 1),
    name      TEXT    DEFAULT 'Bharath',
    title     TEXT    DEFAULT 'Full-Stack Developer',
    bio       TEXT    DEFAULT '',
    avatar    TEXT    DEFAULT '',
    email     TEXT    DEFAULT '',
    phone     TEXT    DEFAULT '',
    location  TEXT    DEFAULT '',
    github    TEXT    DEFAULT '',
    linkedin  TEXT    DEFAULT '',
    twitter   TEXT    DEFAULT '',
    resume_url TEXT   DEFAULT ''
  );
`);

// ── Seed default data if tables are empty ───────────────────────────────────
function seedIfEmpty() {
  const projectCount = db.prepare("SELECT COUNT(*) as c FROM projects").get().c;
  if (projectCount === 0) {
    const insertProject = db.prepare(`
      INSERT INTO projects (title, description, image_url, tech_stack, live_url, github_url, category, featured, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const projects = [
      ["E-Commerce Platform", "A full-featured e-commerce platform with payment integration, product management, cart system, and user authentication. Built with a modern tech stack for optimal performance.", "", "React, Node.js, MongoDB, Stripe", "#", "#", "fullstack", 1, 1],
      ["AI Chat Assistant", "An intelligent chatbot powered by machine learning that provides context-aware responses and supports multiple conversation threads.", "", "Python, TensorFlow, Flask, WebSocket", "#", "#", "ai", 1, 2],
      ["Task Management Dashboard", "A beautiful project management tool with drag-and-drop kanban boards, real-time collaboration, and analytics dashboard.", "", "Vue.js, Express, PostgreSQL, Socket.io", "#", "#", "fullstack", 1, 3],
      ["Weather Analytics App", "A visually stunning weather application with interactive maps, historical data analysis, and predictive forecasting.", "", "JavaScript, D3.js, OpenWeather API, Chart.js", "#", "#", "web", 0, 4],
      ["Portfolio CMS", "A headless CMS for managing portfolio content with a rich text editor, media library, and RESTful API.", "", "Next.js, Prisma, PostgreSQL, Cloudinary", "#", "#", "fullstack", 0, 5],
      ["Fitness Tracker Mobile App", "A cross-platform mobile application for tracking workouts, nutrition, and health metrics with social features.", "", "React Native, Firebase, Redux, HealthKit", "#", "#", "mobile", 0, 6],
    ];

    const insertMany = db.transaction((items) => {
      for (const p of items) insertProject.run(...p);
    });
    insertMany(projects);
  }

  const skillCount = db.prepare("SELECT COUNT(*) as c FROM skills").get().c;
  if (skillCount === 0) {
    const insertSkill = db.prepare(`
      INSERT INTO skills (name, category, level, icon_class, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    const skills = [
      ["HTML5 & CSS3", "frontend", 95, "fab fa-html5", 1],
      ["JavaScript", "frontend", 90, "fab fa-js-square", 2],
      ["React.js", "frontend", 85, "fab fa-react", 3],
      ["Vue.js", "frontend", 75, "fab fa-vuejs", 4],
      ["Node.js", "backend", 88, "fab fa-node-js", 5],
      ["Python", "backend", 82, "fab fa-python", 6],
      ["Express.js", "backend", 85, "fas fa-server", 7],
      ["Django", "backend", 70, "fab fa-python", 8],
      ["MongoDB", "database", 80, "fas fa-database", 9],
      ["PostgreSQL", "database", 78, "fas fa-database", 10],
      ["Git & GitHub", "tools", 90, "fab fa-git-alt", 11],
      ["Docker", "tools", 72, "fab fa-docker", 12],
      ["AWS", "tools", 68, "fab fa-aws", 13],
      ["Figma", "tools", 75, "fab fa-figma", 14],
    ];

    const insertMany = db.transaction((items) => {
      for (const s of items) insertSkill.run(...s);
    });
    insertMany(skills);
  }

  const profileCount = db.prepare("SELECT COUNT(*) as c FROM profile").get().c;
  if (profileCount === 0) {
    db.prepare(`
      INSERT INTO profile (id, name, title, bio, email, location, github, linkedin)
      VALUES (1, 'Bharath', 'Full-Stack Developer',
        'Passionate full-stack developer with 3+ years of experience building modern web applications. I specialize in creating beautiful, performant, and user-friendly digital experiences using cutting-edge technologies. Always eager to learn and take on new challenges.',
        'bharath@example.com', 'India',
        'https://github.com', 'https://linkedin.com')
    `).run();
  }
}

seedIfEmpty();

// ── Query Helpers ───────────────────────────────────────────────────────────
module.exports = {
  // Profile
  getProfile: () => db.prepare("SELECT * FROM profile WHERE id = 1").get(),
  updateProfile: (data) => {
    const stmt = db.prepare(`
      UPDATE profile SET name=?, title=?, bio=?, avatar=?, email=?, phone=?, location=?, github=?, linkedin=?, twitter=?, resume_url=?
      WHERE id = 1
    `);
    return stmt.run(data.name, data.title, data.bio, data.avatar, data.email, data.phone, data.location, data.github, data.linkedin, data.twitter, data.resume_url);
  },

  // Projects
  getAllProjects: () => db.prepare("SELECT * FROM projects ORDER BY sort_order ASC").all(),
  getFeaturedProjects: () => db.prepare("SELECT * FROM projects WHERE featured = 1 ORDER BY sort_order ASC").all(),
  getProjectById: (id) => db.prepare("SELECT * FROM projects WHERE id = ?").get(id),
  createProject: (data) => {
    const stmt = db.prepare(`
      INSERT INTO projects (title, description, image_url, tech_stack, live_url, github_url, category, featured, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(data.title, data.description, data.image_url, data.tech_stack, data.live_url, data.github_url, data.category, data.featured ? 1 : 0, data.sort_order || 0);
  },
  updateProject: (id, data) => {
    const stmt = db.prepare(`
      UPDATE projects SET title=?, description=?, image_url=?, tech_stack=?, live_url=?, github_url=?, category=?, featured=?, sort_order=?
      WHERE id = ?
    `);
    return stmt.run(data.title, data.description, data.image_url, data.tech_stack, data.live_url, data.github_url, data.category, data.featured ? 1 : 0, data.sort_order || 0, id);
  },
  deleteProject: (id) => db.prepare("DELETE FROM projects WHERE id = ?").run(id),

  // Skills
  getAllSkills: () => db.prepare("SELECT * FROM skills ORDER BY sort_order ASC").all(),
  getSkillsByCategory: (cat) => db.prepare("SELECT * FROM skills WHERE category = ? ORDER BY sort_order ASC").all(cat),
  createSkill: (data) => {
    const stmt = db.prepare("INSERT INTO skills (name, category, level, icon_class, sort_order) VALUES (?, ?, ?, ?, ?)");
    return stmt.run(data.name, data.category, data.level, data.icon_class, data.sort_order || 0);
  },
  deleteSkill: (id) => db.prepare("DELETE FROM skills WHERE id = ?").run(id),

  // Messages
  getAllMessages: () => db.prepare("SELECT * FROM messages ORDER BY created_at DESC").all(),
  createMessage: (data) => {
    const stmt = db.prepare("INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)");
    return stmt.run(data.name, data.email, data.subject, data.message);
  },
  markMessageRead: (id) => db.prepare("UPDATE messages SET is_read = 1 WHERE id = ?").run(id),
  deleteMessage: (id) => db.prepare("DELETE FROM messages WHERE id = ?").run(id),

  db,
};
