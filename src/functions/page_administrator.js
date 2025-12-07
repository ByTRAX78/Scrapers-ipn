const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto'); // Para generar UUIDs

// --- CONFIGURACIÓN ---
const URL_ADMIN = 'https://www.ipn.mx/avisos/avisos-del-administrador-3-elementos.html';
const DOWNLOAD_DIR = path.join(__dirname, 'descargas_admin');
const JSON_FILE = path.join(__dirname, 'data_admin.json');

// Agente para ignorar SSL inválidos (IPN suele tener problemas de certificados)
const httpsAgent = new https.Agent({ rejectUnauthorized: false });

const sanitizeFilename = (name) => name.replace(/[^a-z0-9áéíóúñü \-]/gim, "").trim();

const downloadImage = async (url, filename) => {
    try {
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream',
            httpsAgent: httpsAgent
        });
        
        // Detectar extensión o default jpg
        const ext = path.extname(url) || '.jpg';
        const finalName = `${filename}${ext}`;
        const fullPath = path.join(DOWNLOAD_DIR, finalName);

        const writer = fs.createWriteStream(fullPath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => resolve(fullPath));
            writer.on('error', reject);
        });
    } catch (error) {
        console.error(`❌ Error descargando ${url}:`, error.message);
        return null;
    }
};

const scrapeData = async () => {
    try {
        if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR);

        console.log('📡 Conectando a:', URL_ADMIN);
        const { data: html } = await axios.get(URL_ADMIN, { httpsAgent });
        const $ = cheerio.load(html);

        console.log('🔍 Normalizando datos...');

        const postsNormalizados = [];
        const now = new Date().toISOString(); // createdAt y updatedAt

        // Promesas de descarga
        const downloadPromises = [];

        // Buscamos la celda del Título por su color específico (#731e47)
        $('td[style*="#731e47"]').each((index, element) => {
            const titleElement = $(element);
            const title = titleElement.text().trim();
            
            // La fecha está en el <td> inmediatamente anterior
            const dateElement = titleElement.prev(); 
            const fechaTexto = dateElement.text().trim(); // Ej: "Diciembre 10"

            if (!title) return;

            // Encontrar imagen (navegación DOM)
            const infoTable = titleElement.closest('table');
            const infoRow = infoTable.parent().parent();
            const imageRow = infoRow.prev();
            const imgElement = imageRow.find('img');
            let rawImgUrl = imgElement.attr('src');

            if (rawImgUrl) {
                if (!rawImgUrl.startsWith('http')) {
                    rawImgUrl = `https://www.ipn.mx${rawImgUrl}`; 
                }

                // Generamos ID único para este post
                const uniqueId = crypto.randomUUID();
                
                // Preparamos nombre de archivo local
                const safeName = sanitizeFilename(`${fechaTexto}-${title}`);
                const localRelPath = `descargas_admin/${safeName}.jpg`; // Ruta relativa simulada

                // Agregamos a la cola de descargas
                downloadPromises.push(downloadImage(rawImgUrl, safeName));

                // --- CREACIÓN DEL JSON NORMALIZADO ---
                const postObj = {
                    id: uniqueId,
                    __typename: "Post",
                    authorFamily: "Pagina Administrador",
                    authorName: "Administración IPN", // Nombre genérico
                    createdAt: now,
                    dates: [fechaTexto], // Array con la fecha extraída
                    description: title, // Usamos el título como descripción ya que no hay body
                    images: [localRelPath], // Array de imágenes
                    tags: ["Avisos"], // Tag único
                    title: title,
                    post_id: null, // Null para admin
                    post_url: URL_ADMIN, // La URL general
                    updatedAt: now
                };

                postsNormalizados.push(postObj);
            }
        });

        // Esperar a que terminen las descargas
        await Promise.all(downloadPromises);

        console.log(`✅ Procesados ${postsNormalizados.length} posts.`);
        
        fs.writeFileSync(JSON_FILE, JSON.stringify(postsNormalizados, null, 2));
        console.log(`📄 JSON guardado en: ${JSON_FILE}`);

    } catch (error) {
        console.error('❌ Error fatal:', error);
    }
};

scrapeData();