const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');
const crypto = require('crypto');
const path = require('path');
const { URL_ADMIN, DOWNLOAD_DIR_ADMIN } = require('../utils/constants');
const { saveMedia } = require('../utils/saved_data');

const httpsAgent = new https.Agent({ rejectUnauthorized: false });
const sanitizeFilename = (name) => name.replace(/[^a-z0-9áéíóúñü \-]/gim, "").trim();

const scrapeAdministratorPage = async () => {
    const { data: html } = await axios.get(URL_ADMIN, { httpsAgent });
    const $ = cheerio.load(html);
    const posts = [];
    const downloadPromises = [];

    $('td[style*="#731e47"]').each((_, element) => {
        const titleEl = $(element);
        const title = titleEl.text().trim();
        const date = titleEl.prev().text().trim();
        if (!title) return;
        const uniqueString = `${date}-${title}`;
        const contentHash = crypto.createHash('md5').update(uniqueString).digest('hex');

        const imgRow = titleEl.closest('table').parent().parent().prev();
        let imgUrl = imgRow.find('img').attr('src');

        if (imgUrl) {
            if (!imgUrl.startsWith('http')) imgUrl = `https://www.ipn.mx${imgUrl}`;
            
            const safeName = sanitizeFilename(`${date}-${title}`);
            const ext = path.extname(imgUrl) || '.jpg';
            const fileName = `${safeName}${ext}`;

            const processPromise = async () => {
                try {
                    const response = await axios({ url: imgUrl, method: 'GET', responseType: 'stream', httpsAgent });
                    const savedPath = await saveMedia(response.data, DOWNLOAD_DIR_ADMIN, fileName, 'image/jpeg');
                    
                    posts.push({
                        id: crypto.randomUUID(),
                        __typename: "Post",
                        authorFamily: "Pagina Administrador",
                        authorName: "Administración IPN",
                        createdAt: new Date().toISOString(),
                        dates: [date],
                        description: "",
                        images: [savedPath],
                        tags: [],
                        title: title,
                        post_id: contentHash,
                        post_url: URL_ADMIN
                    });
                } catch (e) {
                    console.error("Error bajando imagen admin", e);
                }
            };
            downloadPromises.push(processPromise());
        }
    });

    await Promise.all(downloadPromises);
    return posts;
};

module.exports = scrapeAdministratorPage;