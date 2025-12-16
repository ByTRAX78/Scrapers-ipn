# File: Scrapers-IPN/Dockerfile

# Usamos la imagen base de AWS Lambda Node.js 20
FROM public.ecr.aws/lambda/nodejs:20 AS builder

# Establecemos el directorio de trabajo base para toda la aplicación
WORKDIR /var/task

# --- 1. Preparar la Lambda 'scrapers-maining' ---
# Creamos la carpeta del proyecto dentro del contenedor
RUN mkdir -p scrapers-maining
COPY scrapers-maining/package*.json scrapers-maining/

# Instalamos las dependencias específicas del scraper
WORKDIR /var/task/scrapers-maining
RUN npm install --omit=dev

# --- 2. Preparar la Lambda 'ai-agent' ---
# Creamos la carpeta del proyecto
RUN mkdir -p ../ai-agent
COPY ai-agent/package*.json ../ai-agent/

# Instalamos las dependencias específicas del agente de IA
WORKDIR /var/task/ai-agent
RUN npm install --omit=dev

# --- 3. Imagen de Ejecución Final (Runtime) ---
FROM public.ecr.aws/lambda/nodejs:20

# El directorio de trabajo de AWS Lambda
WORKDIR /var/task

# Copiamos los archivos de código de ambas Lambdas
COPY scrapers-maining/ ./scrapers-maining/
COPY ai-agent/ ./ai-agent/

# Copiamos los node_modules pre-instalados de la fase 'builder'
COPY --from=builder /var/task/scrapers-maining/node_modules ./scrapers-maining/node_modules
COPY --from=builder /var/task/ai-agent/node_modules ./ai-agent/node_modules

# El CMD por defecto de la imagen de Lambda, lo sobreescribiremos en el makefile