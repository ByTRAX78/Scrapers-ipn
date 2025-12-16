module.exports = {
    ENV: process.env.ENV || 'local',

    AWS_REGION: process.env.AWS_REGION || 'us-east-2',
    S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
    SQS_QUEUE_URL: process.env.SQS_QUEUE_URL,
    
    URL_ADMIN: 'https://www.ipn.mx/avisos/avisos-del-administrador-3-elementos.html',
    DOWNLOAD_DIR_ADMIN: '/tmp/descargas_admin',
    
    PAGE_IDS_FB: ['100066157736359', '61584571573786'],
    API_HOST_FB: 'facebook-scraper3.p.rapidapi.com',
    API_KEY_RAPID: process.env.API_KEY_RAPID,
    DOWNLOAD_DIR_FB: '/tmp/descargas_fb',
    
    TARGET_ACCOUNTS_IG: ['ipn_dri', 'fomento_a_la_cultura', 'dae_ipn', 'ipn_oficial'],
    POST_LIMIT_IG: 5,
    API_HOST_IG: 'instagram120.p.rapidapi.com',
    DOWNLOAD_DIR_IG: '/tmp/descargas_ig',
    
    FINAL_JSON_FILE: '/tmp/consolidated_scraped_data.json'
};