const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GEMINI_KEY, S3_BUCKET, ENV } = require('../utils/constants');
const { s3 } = require('../utils/aws_clients');

const genAI = new GoogleGenerativeAI(GEMINI_KEY);
const modelJson = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    generationConfig: {
        temperature: 0, 
        responseMimeType: "application/json"
    }
});

const modelCreative = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    generationConfig: {
        temperature: 0.85,
    }
});

const modelStrict = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    generationConfig: {
        temperature: 0,
    }
});

const isVideoFile = (filePath) => {
    const videoExtensions = ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.flv'];
    const ext = path.extname(filePath).toLowerCase();
    return videoExtensions.includes(ext);
};

const getImageBuffer = async (pathOrKey) => {
    try {
        if (ENV === 'local') {
            if (fs.existsSync(pathOrKey)) {
                console.log(`📂 [Local] Imagen encontrada: ${pathOrKey}`);
                
                if (isVideoFile(pathOrKey)) {
                    console.warn(`⚠️ [Local] Archivo es video, no se procesará como imagen: ${pathOrKey}`);
                    return null;
                }
                
                return fs.readFileSync(pathOrKey);
            } else {
                console.warn(`❌ [Local] Imagen NO encontrada: ${pathOrKey}`);
                return null;
            }
        } else {
            let key = pathOrKey.startsWith('/') ? pathOrKey.substring(1) : pathOrKey;
            if (!key.startsWith('public/')) key = `public/${key}`;

            if (isVideoFile(key)) {
                console.warn(`⚠️ [S3] Archivo es video, no se procesará como imagen: ${key}`);
                return null;
            }

            const params = { Bucket: S3_BUCKET, Key: key };
            const data = await s3.getObject(params).promise();
            return data.Body;
        }
    } catch (error) {
        console.error("Error obteniendo imagen", error.message);
        return null;
    }
};

const agentValidation = async (text, imageBuffer) => {
    if (ENV === 'local') console.log(`🤖 [Agente Validación] Analizando contenido...`);
    
    const prompt = "Analiza el contenido. Responde SOLO con 'SAFE' si es contenido apropiado para una universidad (sin obscenidades, violencia, odio) o 'UNSAFE' si no lo es.";
    try {
        let result;
        if (imageBuffer) {
            result = await modelStrict.generateContent([
                prompt, 
                { inlineData: { data: imageBuffer.toString("base64"), mimeType: "image/jpeg" } }
            ]);
        } else {
            result = await modelStrict.generateContent(`${prompt}. Texto: ${text}`);
        }
        const response = result.response.text().trim().toUpperCase();
        
        if (ENV === 'local') console.log(`   👉 Veredicto: ${response}`);
        return response.includes('SAFE');
    } catch (e) { 
        return true; 
    } 
};

const agentRelevance = async (text, imageBuffer) => {
    const categories = ['clubes', 'vacantes', 'ferias', 'conferencias', 'avisos', 'intership', 'cursos', 'becas', 'culturales', 'eventos'];
    
    const prompt = `Actúa como un filtro editorial estricto para estudiantes de Ingeniería en Informática de la UPIICSA (IPN).

ENTRADA: Texto: "${text}"

TAREA: Determina si este anuncio es RELEVANTE o IRRELEVANTE.

CRITERIOS DE RELEVANCIA (SI cumple alguno, es TRUE):
1. Temas de Informática, Tecnología, Software, Hackathons o IA.
2. Trámites escolares, administrativos o avisos generales de la UPIICSA o IPN.
3. Oportunidades profesionales: Vacantes, Internships, Servicio Social.
4. Vida estudiantil general: Becas, Deportes, Cultura, Idiomas (CENLEX).
5. Encaja claramente en una de estas categorías: ${JSON.stringify(categories)}.

CRITERIOS DE IRRELEVANCIA (Es FALSE):
1. Noticias específicas de otras escuelas (ESIME, ESCA, etc.) que no afectan a UPIICSA.
2. Temas ajenos a la ingeniería/administración (ej: recetas de cocina, medicina especializada, biología pura) a menos que sea un evento cultural general.
3. Spam o publicidad no relacionada con la vida académica.

SALIDA ESPERADA (JSON VÁLIDO):
{
  "isRelevant": boolean,
  "reason": "Breve explicación de por qué"
}

RESPONDE SOLO EL JSON:`;

    try {
        let result;
        if (imageBuffer) {
            result = await modelJson.generateContent([
                prompt, 
                { inlineData: { data: imageBuffer.toString("base64"), mimeType: "image/jpeg" } }
            ]);
        } else {
            result = await modelJson.generateContent(prompt);
        }
        
        let txt = result.response.text().trim();
        txt = txt.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
        
        const jsonResult = JSON.parse(txt);
        return jsonResult.isRelevant;

    } catch (e) {
        return true; 
    }
};

const agentDescription = async (currentDesc, imageBuffer, title) => {
    if (currentDesc && currentDesc.length > 20) return currentDesc;

    const prompt = `Actúa como un experto en redes sociales universitarias. 
    Genera una descripción CORTA (máximo 2 líneas), vibrante, atractiva y "cool" para este post.
    Usa emojis divertidos. Invita a la participación.
    Reglas ESTRICTAS:
    1. NO uses negritas (**texto**), cursivas ni Markdown.
    2. NO des introducciones como "Aquí tienes". Ve directo al grano.
    3. NO uses saltos de línea. Todo en un solo párrafo continuo.
    Titulo: ${title}.`;

    try {
        let result;
        if (imageBuffer) {
            result = await modelCreative.generateContent([
                prompt, 
                { inlineData: { data: imageBuffer.toString("base64"), mimeType: "image/jpeg" } }
            ]);
        } else {
            result = await modelCreative.generateContent(prompt);
        }
        
        let text = result.response.text();
        text = text
            .replace(/(\*\*|__)/g, '') 
            .replace(/^Aquí tienes.*?:/i, '')
            .replace(/\n/g, ' ') 
            .replace(/\s+/g, ' ') 
            .trim();

        if (ENV === 'local') console.log(`   👉 Resumen: "${text.substring(0, 50)}..."`);
        return text;
    } catch (e) { 
        console.error("Error en descripción", e.message);
        return title; 
    }
};

const agentTitle = async (text, imageBuffer) => {
    const prompt = `Genera un título ÚNICO, extremadamente llamativo y corto para este post.
    REGLA DE ORO: MÁXIMO 25 CARACTERES. Si te pasas, es un error crítico.
    
    Contexto: "${text}"
    
    Instrucciones:
    1. Debe ser "punchy" y directo.
    2. Sin comillas, sin markdown, sin emojis.
    3. Si no hay suficiente contexto, usa "Aviso Importante".
    
    Responde SOLO el título:`;

    try {
        let result;
        if (imageBuffer) {
            result = await modelCreative.generateContent([
                prompt, 
                { inlineData: { data: imageBuffer.toString("base64"), mimeType: "image/jpeg" } }
            ]);
        } else {
            result = await modelCreative.generateContent(prompt);
        }
        
        let title = result.response.text()
            .trim()
            .replace(/['"*_]/g, '') 
            .replace(/\n/g, ' ');
        
        if (ENV === 'local') console.log(`   👉 Título Generado: "${title}"`);
        return title;
    } catch (e) {
        console.error("Error generando título", e.message);
        return "Aviso IPN"; 
    }
};

const agentTagsAndDates = async (text, imageBuffer, knownDate) => {
    if (ENV === 'local') console.log(`🤖 [Agente Datos] Procesando fechas (Input: "${knownDate}")...`);

    const categories = ['clubes', 'vacantes', 'ferias', 'conferencias', 'avisos', 'intership', 'cursos', 'becas', 'culturales', 'eventos'];
    const today = new Date().toISOString().split('T')[0];

    const prompt = `Eres un extractor de datos que SOLO responde JSON válido. 
    Fecha actual: ${today}

ENTRADA:
- Fecha previa detectada: "${knownDate || 'NINGUNA'}"
- Texto: "${text}"
    
    TAREA:
1. CATEGORÍA: Selecciona UNA de: ${JSON.stringify(categories)}
2. FECHA:
   - Si hay "Fecha previa detectada", conviértela a formato DD/MM/AAAA (por ahora el año es 2025)
   - Si dice "NINGUNA", búscala en el texto
   - Si no existe, usa "Próximamente"

FORMATO DE SALIDA (JSON PURO, SIN TEXTO ADICIONAL):
{
  "tag": "categoría_aquí",
  "date": "DD/MM/AAAA o Próximamente"
}

PROHIBIDO:
- Introduciones tipo "Aquí está", "Entendido", "EXTRACCIÓN"
- Explicaciones antes/después del JSON
- Texto conversacional
- Markdown (backticks)

RESPONDE SOLO EL JSON:`;

    try {
        let result;
        if (imageBuffer) {
            result = await modelJson.generateContent([
                prompt, 
                { inlineData: { data: imageBuffer.toString("base64"), mimeType: "image/jpeg" } }
            ]);
        } else {
            result = await modelJson.generateContent(prompt);
        }
        
        let txt = result.response.text().trim();
        
        txt = txt
            .replace(/```json\s*/gi, '')
            .replace(/```\s*/g, '')
            .replace(/^[^{]*/, '')
            .replace(/[^}]*$/, '') 
            .trim();

        if (!txt.startsWith('{') || !txt.endsWith('}')) {
            console.error(`❌ Respuesta inválida (no es JSON): "${txt.substring(0, 50)}..."`);
            throw new Error('La respuesta no es un JSON válido');
        }

        const jsonResult = JSON.parse(txt);

        if (!jsonResult.tag || !categories.includes(jsonResult.tag)) {
            console.warn(`⚠️ Categoría inválida: "${jsonResult.tag}", usando default`);
            jsonResult.tag = "avisos";
        }

        if (!jsonResult.date) {
            jsonResult.date = "Próximamente";
        }

        if (ENV === 'local') {
            console.log(`   👉 Tag: ${jsonResult.tag}`);
            console.log(`   👉 Fecha: ${jsonResult.date}`);
        }
        
        return jsonResult;
    } catch (e) {
        console.error("Error en Tags/Fechas", e.message);
        return { 
            tag: "avisos", 
            date: knownDate || "Próximamente" 
        };
    }
};

module.exports = { getImageBuffer, agentValidation, agentDescription, agentTitle, agentTagsAndDates, agentRelevance };