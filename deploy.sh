#!/bin/bash
set -e # Detener el script si hay errores

# Colores para logs
GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}🚀 Iniciando proceso de despliegue unificado...${NC}"

# ---------------------------------------------------------
# 1. GESTIÓN DE VARIABLES DE ENTORNO
# ---------------------------------------------------------
# Si existe el archivo .env, lo cargamos (Solo para local)
if [ -f .env ]; then
  echo -e "${GREEN}📄 Cargando variables desde .env local...${NC}"
  set -a # Exportar automáticamente
  source .env
  set +a
  
  # Mapeo automático para Terraform si no usaste el prefijo TF_VAR_ en tu .env
  export TF_VAR_rapid_api_key=${API_KEY_RAPID}
  export TF_VAR_gemini_api_key=${GEMINI_API_KEY}
fi

# ---------------------------------------------------------
# 2. DESPLIEGUE DE INFRAESTRUCTURA (TERRAFORM)
# ---------------------------------------------------------
echo -e "${CYAN}🏗️  Desplegando Infraestructura con Terraform...${NC}"
cd Terraform
terraform init
terraform apply -auto-approve
cd ..

# ---------------------------------------------------------
# 3. PREPARACIÓN DE DEPENDENCIAS (INSTALACIÓN EFÍMERA)
# ---------------------------------------------------------
echo -e "${CYAN}📦 Instalando dependencias (Modo Producción)...${NC}"
echo "   🔹 Instalando dependencias en la raíz (Plugins)..."
npm ci

# Lista de tus carpetas de lambdas
LAMBDAS=("scrapers-maining" "ai-agent" "administrator" "manage-user-subscription" "notification-trigger")

for lambda in "${LAMBDAS[@]}"; do
  echo "   🔹 Instalando en $lambda..."
  cd "$lambda"
  npm ci --omit=dev --silent # 'ci' es más rápido y limpio para CI/CD
  cd ..
done

# ---------------------------------------------------------
# 4. DESPLIEGUE DE APLICACIÓN (SERVERLESS)
# ---------------------------------------------------------
echo -e "${CYAN}Vm☁️  Desplegando Lambdas con Serverless Framework...${NC}"
# Asumimos que serverless está instalado globalmente o usamos npx
npx serverless@3 deploy --stage dev

# ---------------------------------------------------------
# 5. LIMPIEZA (ELIMINAR NODE_MODULES)
# ---------------------------------------------------------
echo -e "${CYAN}🧹 Limpiando dependencias locales para mantener el entorno limpio...${NC}"

for lambda in "${LAMBDAS[@]}"; do
  echo "   🔸 Borrando node_modules en $lambda..."
  rm -rf "$lambda/node_modules"
  rm -rf .serverless
  rm -rf node_modules
done

echo -e "${GREEN}✅ ¡Despliegue completado exitosamente!${NC}"