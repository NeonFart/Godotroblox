const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Serveur HTTP pour Express
const server = app.listen(PORT, () => console.log(`🚀 Serveur actif sur le port ${PORT}`));

// Serveur WebSocket attaché au même serveur
const wss = new WebSocketServer({ server });

// Stockage temporaire des connexions Godot
let godotClients = new Set();

wss.on('connection', (ws) => {
    godotClients.add(ws);
    console.log("💻 Un client Godot s'est connecté !");
    
    ws.on('close', () => {
        godotClients.delete(ws);
        console.log("❌ Un client Godot s'est déconnecté.");
    });
});

// 🤖 ROUTE POUR ROBLOX : Il envoie ses messages ici via POST
app.post('/roblox-msg', (req, res) => {
    const { user, text } = req.body;
    
    if (!user || !text) {
        return res.status(400).send({ error: "Données incomplètes" });
    }

    const payload = JSON.stringify({ type: "message", user: user, text: text, source: "Roblox" });

    // On diffuse le message à tous les clients Godot connectés en temps réel !
    godotClients.forEach(client => {
        if (client.readyState === 1) { client.send(payload); }
    });

    res.send({ status: "Diffusé avec succès à Godot !" });
});
