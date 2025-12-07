const axios = require('axios');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// --- CONFIGURACIÓN ---
const PAGE_ID = '100066157736359'; // UPIICSA
const API_CONFIG = {
    method: 'GET',
    url: 'https://facebook-scraper3.p.rapidapi.com/page/posts',
    params: { page_id: PAGE_ID },
    headers: {
        'x-rapidapi-host': 'facebook-scraper3.p.rapidapi.com',
        'x-rapidapi-key': '730448759amsh94e425e4b70c5d2p1e88a9jsn1152275caec3'
    }
};

const DOWNLOAD_DIR = path.join(__dirname, 'descargas_fb');
const JSON_FILE = path.join(__dirname, 'data_fb.json');

const downloadImage = async (url, filename) => {
    try {
        const response = await axios({ url, method: 'GET', responseType: 'stream' });
        const fullPath = path.join(DOWNLOAD_DIR, `${filename}.jpg`);
        const writer = fs.createWriteStream(fullPath);
        response.data.pipe(writer);
        return new Promise((resolve, reject) => {
            writer.on('finish', () => resolve(fullPath));
            writer.on('error', reject);
        });
    } catch (error) { return null; }
};

const main = async () => {
    try {
        if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR);

        console.log(`📡 Consultando API FB para ID: ${PAGE_ID}...`);
        const response = await axios.request(API_CONFIG);
        const posts = response.data.results;
        
        console.log(`🔍 Normalizando ${posts.length} posts...`);
        const cleanData = [];
        const now = new Date().toISOString();

        for (const post of posts) {
            // Extraer datos crudos
            const rawMsg = post.message || post.message_rich || "Sin descripción";
            const rawImg = (post.image && post.image.uri) ? post.image.uri : null;
            const authorName = (post.author && post.author.name) ? post.author.name : "Facebook Page";
            
            // Generar título (Primeros 50 caracteres del mensaje)
            let title = rawMsg.split('\n')[0]; // Primera linea
            if (title.length > 50) title = title.substring(0, 50) + "...";

            // Imagen local
            let localImages = [];
            if (rawImg) {
                await downloadImage(rawImg, post.post_id);
                localImages.push(`descargas_fb/${post.post_id}.jpg`);
            }

            // --- JSON NORMALIZADO ---
            const normalizedPost = {
                id: crypto.randomUUID(),
                __typename: "Post",
                authorFamily: "Facebook",
                authorName: authorName, // "UPIICSA"
                createdAt: now,
                dates: [], // Pendiente
                description: rawMsg,
                images: localImages,
                tags: ["Facebook"],
                title: title,
                post_id: post.post_id,
                post_url: post.url,
                updatedAt: now
            };

            cleanData.push(normalizedPost);
        }

        fs.writeFileSync(JSON_FILE, JSON.stringify(cleanData, null, 2));
        console.log(`📄 JSON guardado en: ${JSON_FILE}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
};

main();