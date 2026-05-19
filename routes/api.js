const express = require("express");
const router = express.Router();
const db = require("../database");

// ── Profile ─────────────────────────────────────────────────────────────────
router.get("/profile", (_req, res) => {
    try {
        const profile = db.getProfile();
        res.json(profile);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put("/profile", (req, res) => {
    try {
        db.updateProfile(req.body);
        res.json({ success: true, data: db.getProfile() });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ── Projects ────────────────────────────────────────────────────────────────
router.get("/projects", (_req, res) => {
    try {
        const projects = db.getAllProjects();
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get("/projects/featured", (_req, res) => {
    try {
        const projects = db.getFeaturedProjects();
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get("/projects/:id", (req, res) => {
    try {
        const project = db.getProjectById(req.params.id);
        if (!project) return res.status(404).json({ error: "Project not found" });
        res.json(project);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post("/projects", (req, res) => {
    try {
        const result = db.createProject(req.body);
        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put("/projects/:id", (req, res) => {
    try {
        db.updateProject(req.params.id, req.body);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete("/projects/:id", (req, res) => {
    try {
        db.deleteProject(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ── Skills ──────────────────────────────────────────────────────────────────
router.get("/skills", (_req, res) => {
    try {
        const skills = db.getAllSkills();
        res.json(skills);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get("/skills/:category", (req, res) => {
    try {
        const skills = db.getSkillsByCategory(req.params.category);
        res.json(skills);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post("/skills", (req, res) => {
    try {
        const result = db.createSkill(req.body);
        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete("/skills/:id", (req, res) => {
    try {
        db.deleteSkill(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ── Messages (Contact Form) ────────────────────────────────────────────────
router.get("/messages", (_req, res) => {
    try {
        const messages = db.getAllMessages();
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post("/messages", (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ error: "Name, email, and message are required." });
        }
        const result = db.createMessage({ name, email, subject, message });
        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.patch("/messages/:id/read", (req, res) => {
    try {
        db.markMessageRead(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete("/messages/:id", (req, res) => {
    try {
        db.deleteMessage(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
