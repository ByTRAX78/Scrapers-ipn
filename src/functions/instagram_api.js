const axios = require('axios');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// --- CONFIGURACIÓN ---
const TARGET_ACCOUNTS = ['ipn_dri', 'fomento_a_la_cultura', 'dae_ipn', 'ipn_oficial'];
const POST_LIMIT = 5;
const API_KEY = '730448759amsh94e425e4b70c5d2p1e88a9jsn1152275caec3';

const DOWNLOAD_DIR = path.join(__dirname, 'descargas_ig');
const JSON_FILE = path.join(__dirname, 'data_ig.json');

const downloadMedia = async (url, filename) => {
    try {
        const response = await axios({ url, method: 'GET', responseType: 'stream' });
        const fullPath = path.join(DOWNLOAD_DIR, filename);
        const writer = fs.createWriteStream(fullPath);
        response.data.pipe(writer);
        return new Promise((r, j) => { writer.on('finish', r); writer.on('error', j); });
    } catch (e) { return null; }
};

const processUser = async (username, globalList) => {
    console.log(`\n📡 Procesando: @${username}...`);
    try {
        const response = await axios.request({
            method: 'POST',
            url: 'https://instagram120.p.rapidapi.com/api/instagram/posts',
            headers: {
                'Content-Type': 'application/json',
                'x-rapidapi-host': 'instagram120.p.rapidapi.com',
                'x-rapidapi-key': API_KEY
            },
            data: { username: username, maxId: "" }
        });

        if (!response.data.result || !response.data.result.edges) return;

        // Intentar sacar el nombre completo del objeto user si existe en la raíz
        let fullName = username; 
        if (response.data.result.user && response.data.result.user.full_name) {
            fullName = response.data.result.user.full_name;
        }

        const edges = response.data.result.edges.slice(0, POST_LIMIT);
        const now = new Date().toISOString();

        for (const edge of edges) {
            const node = edge.node;
            const code = node.code; // Post ID corto
            const caption = node.caption ? node.caption.text : "Sin descripción";
            
            // Detectar media
            let mediaUrl = null;
            let ext = '.jpg';
            if (node.video_versions) {
                mediaUrl = node.video_versions[0].url;
                ext = '.mp4';
            } else if (node.image_versions2 && node.image_versions2.candidates) {
                mediaUrl = node.image_versions2.candidates[0].url;
            }

            // Descarga Local
            let localImages = [];
            if (mediaUrl) {
                const fileName = `${username}_${code}${ext}`;
                await downloadMedia(mediaUrl, fileName);
                localImages.push(`descargas_ig/${fileName}`);
            }

            // Título simulado
            let title = caption.split('\n')[0];
            if (title.length > 50) title = title.substring(0, 50) + "...";

            // --- JSON NORMALIZADO ---
            const normalizedPost = {
                id: crypto.randomUUID(),
                __typename: "Post",
                authorFamily: "Instagram",
                authorName: fullName, // Ej: "DAE IPN"
                createdAt: now,
                dates: [], 
                description: caption,
                images: localImages,
                tags: ["Instagram"],
                title: title,
                post_id: node.id, // ID largo numérico
                post_url: `https://www.instagram.com/p/${code}/`,
                updatedAt: now
            };

            globalList.push(normalizedPost);
        }
    } catch (error) {
        console.error(`   ❌ Error con ${username}:`, error.message);
    }
};

const main = async () => {
    if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR);
    const allData = [];

    for (const acc of TARGET_ACCOUNTS) {
        await processUser(acc, allData);
        // Pequeña pausa
        await new Promise(r => setTimeout(r, 1000));
    }

    fs.writeFileSync(JSON_FILE, JSON.stringify(allData, null, 2));
    console.log(`\n✨ Finalizado. Datos guardados en ${JSON_FILE}`);
};

main();