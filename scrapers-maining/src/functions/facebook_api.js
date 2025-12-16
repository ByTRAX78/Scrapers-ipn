const axios = require('axios');
const crypto = require('crypto');
const { PAGE_IDS_FB, API_KEY_RAPID, API_HOST_FB, DOWNLOAD_DIR_FB } = require('../utils/constants');
const { saveMedia } = require('../utils/saved_data');

const scrapeFacebook = async () => {
    const allPosts = [];
    for (const pageId of PAGE_IDS_FB) {
        console.log(`▶ Scrapeando página Facebook ID: ${pageId}`);
        try {
            const response = await axios.get(`https://${API_HOST_FB}/page/posts`, {
                params: { page_id: pageId },
                headers: { 'x-rapidapi-host': API_HOST_FB, 'x-rapidapi-key': API_KEY_RAPID }
            });

            if (!response.data || !response.data.results) {
                console.warn(`⚠️ No se encontraron posts para la página ${pageId}`);
                continue;
            }

            const promises = [];

            for (const item of response.data.results) {
                const msg = item.message || item.message_rich || "Sin descripción";
                const imgUri = item.image?.uri || null;
                const author = item.author?.name || "Facebook Page";
                let title = msg.split('\n')[0].substring(0, 50) + (msg.length > 50 ? "..." : "");

                const processPost = async () => {
                    let images = [];
                    if (imgUri) {
                        try {
                            const imgResp = await axios({ url: imgUri, method: 'GET', responseType: 'stream' });
                            const saved = await saveMedia(imgResp.data, DOWNLOAD_DIR_FB, `${item.post_id}.jpg`, 'image/jpeg');
                            images.push(saved);
                        } catch (e) { console.error("Error img FB", e.message); }
                    }

                    allPosts.push({
                        id: crypto.randomUUID(),
                        __typename: "Post",
                        authorFamily: "Facebook",
                        authorName: author,
                        createdAt: new Date().toISOString(),
                        dates: [],
                        description: msg,
                        images: images,
                        tags: [],
                        title: title,
                        post_id: item.post_id,
                        post_url: item.url
                    });
                };
                promises.push(processPost());
            }
            await Promise.all(promises);

        } catch (error) {
            console.error(`❌ Error scrapeando página FB ${pageId}:`, error.message);
        }
    }

    return allPosts;
};

module.exports = scrapeFacebook;