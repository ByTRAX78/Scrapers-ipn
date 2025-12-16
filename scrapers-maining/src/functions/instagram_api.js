const axios = require('axios');
const crypto = require('crypto');
const { TARGET_ACCOUNTS_IG, POST_LIMIT_IG, API_KEY_RAPID, API_HOST_IG, DOWNLOAD_DIR_IG } = require('../utils/constants');
const { saveMedia } = require('../utils/saved_data');

const processUser = async (username, list) => {
    try {
        const { data } = await axios.post(`https://${API_HOST_IG}/api/instagram/posts`, 
            { username, maxId: "" },
            { headers: { 'Content-Type': 'application/json', 'x-rapidapi-host': API_HOST_IG, 'x-rapidapi-key': API_KEY_RAPID } }
        );

        if (!data.result?.edges) return;
        const fullName = data.result.user?.full_name || username;
        
        const promises = [];

        for (const edge of data.result.edges.slice(0, POST_LIMIT_IG)) {
            const node = edge.node;
            const caption = node.caption?.text || "Sin descripción";
            let mediaUrl = node.video_versions?.[0]?.url || node.image_versions2?.candidates?.[0]?.url;
            let ext = node.video_versions ? '.mp4' : '.jpg';
            let mime = node.video_versions ? 'video/mp4' : 'image/jpeg';
            let title = caption.split('\n')[0].substring(0, 50) + (caption.length > 50 ? "..." : "");

            const task = async () => {
                let images = [];
                if (mediaUrl) {
                    try {
                        const mResp = await axios({ url: mediaUrl, method: 'GET', responseType: 'stream' });
                        const fName = `${username}_${node.code}${ext}`;
                        const saved = await saveMedia(mResp.data, DOWNLOAD_DIR_IG, fName, mime);
                        images.push(saved);
                    } catch(e) { console.error("Error img IG", e); }
                }

                list.push({
                    id: crypto.randomUUID(),
                    __typename: "Post",
                    authorFamily: "Instagram",
                    authorName: fullName,
                    createdAt: new Date().toISOString(),
                    dates: [],
                    description: caption,
                    images: images,
                    tags: [],
                    title: title,
                    post_id: node.id,
                    post_url: `https://www.instagram.com/p/${node.code}/`
                });
            };
            promises.push(task());
        }
        await Promise.all(promises);
    } catch (e) { 
        console.error(`Error en IG user ${username}`, e.message); 
    }
};

const scrapeInstagram = async () => {
    const data = [];
    for (const acc of TARGET_ACCOUNTS_IG) {
        await processUser(acc, data);
        await new Promise(r => setTimeout(r, 1000));
    }
    return data;
};

module.exports = scrapeInstagram;