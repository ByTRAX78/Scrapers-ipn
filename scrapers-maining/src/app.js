const scrapeAdmin = require('./functions/page_administrator');
const scrapeFacebook = require('./functions/facebook_api');
const scrapeInstagram = require('./functions/instagram_api');
const { sendData } = require('./utils/saved_data');

const runFullScan = async () => {
    let consolidatedData = []
    
    try {
        const adminData = await scrapeAdmin();
        consolidatedData.push(...adminData);
        console.log(`✅ Admin IPN finalizado: ${adminData.length} posts.`);
    } catch (error) {
        console.error(`❌ Falló Scraper Admin: ${error.message}`);
    }

    console.log("▶ Iniciando Scraper: Facebook");
    try {
        const fbData = await scrapeFacebook();
        consolidatedData.push(...fbData);
        console.log(`✅ Facebook finalizado: ${fbData.length} posts.`);
    } catch (error) {
        console.error(`❌ Falló Scraper Facebook: ${error.message}`);
    }

    console.log("▶ Iniciando Scraper: Instagram");
    try {
        const igData = await scrapeInstagram();
        consolidatedData.push(...igData);
        console.log(`✅ Instagram finalizado: ${igData.length} posts.`);
    } catch (error) {
        console.error(`❌ Falló Scraper Instagram: ${error.message}`);
    }

    const result = await sendData(consolidatedData);
    console.log(result);
    return consolidatedData;
};

const main = async (event) => {
    if (event.action === "full_scan") {
        const results = await runFullScan();
        return { status: "success", total_posts: results.length };
    }
    return { status: "ignored" };
};

module.exports = { main };