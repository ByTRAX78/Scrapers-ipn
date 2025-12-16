# 🕷️ Scrapers IPN - Sistema de Monitoreo y Notificaciones Inteligentes
Este proyecto es una solución **Serverless** integral diseñada para la extracción automatizada de datos (Web Scraping), procesamiento inteligente mediante IA (Google Gemini) y distribución de notificaciones a usuarios.

El sistema monitorea fuentes de información (redes sociales como Facebook e Instagram), procesa el contenido para estructurarlo y notifica a los suscriptores sobre nuevas publicaciones relevantes relacionadas con la UPIICSA / IPN.

## 🚀 Arquitectura del SistemaEl proyecto opera como un **Monorepo** que integra infraestructura y lógica de negocio, desplegado 100% en AWS utilizando una arquitectura dirigida por eventos:

1. **Scraper Lambda (`scrapers-maining`)**: Se ejecuta programadamente para extraer datos de redes sociales. Guarda evidencias en **S3** y envía metadatos a **SQS**.
2. **AI Agent (`ai-agent`)**: Triggered por SQS. Utiliza **Google Gemini Pro** para analizar, clasificar y limpiar la información extraída. Guarda los resultados estructurados en **DynamoDB**.
3. **Notification Trigger (`notification-trigger`)**: Escucha cambios en DynamoDB (Streams). Cuando se detecta un nuevo post procesado, dispara notificaciones.
4. **User Management (`manage-user-subscription`)**: API para gestionar suscripciones de usuarios a través de **AWS SNS**.
5. **Administrator (`administrator`)**: API administrativa para gestión de contenido y configuraciones.

---

## 📋 Requisitos PreviosPara ejecutar y desplegar este proyecto necesitas tener instalado:

* **Node.js** (v20.x recomendado)
* **Docker** (Para pruebas locales y empaquetado)
* **Terraform** (Para Infraestructura como Código)
* **AWS CLI** (Configurado con credenciales de administrador)
* **Serverless Framework V3** (`npm install -g serverless@3`)

---

## ⚙️ Configuración del Entorno###1. Variables de EntornoCrea un archivo `.env` en la raíz del proyecto basado en las necesidades del script `deploy.sh`.

```bash
# Credenciales y Keys
API_KEY_RAPID=tu_api_key_de_rapidapi
GEMINI_API_KEY=tu_api_key_de_google_gemini

# AWS (Opcional si ya tienes configurado AWS CLI)
AWS_PROFILE=tu_perfil_aws

```

### 2. Estructura del ProyectoEl repositorio está organizado como un monorepo:

* `Terraform/`: Definición de infraestructura (DynamoDB, S3, SSM, IAM).
* `scrapers-maining/`: Lógica de extracción de datos.
* `ai-agent/`: Lógica de procesamiento con IA.
* `administrator/`: Endpoints de administración.
* `manage-user-subscription/`: Gestión de usuarios SNS.
* `notification-trigger/`: Disparador de notificaciones por eventos.

---

## 🛠️ Ejecución Local (Docker)El proyecto incluye un `Makefile` maestro para facilitar las pruebas locales sin necesidad de desplegar en la nube.

1. **Construir la imagen base:**
```bash
make build

```


2. **Probar el Scraper:**
Ejecuta el scraper en un contenedor aislado que guardará resultados en `./scrapers-maining/resultados`.
```bash
make run-scraper

```


3. **Probar el Agente de IA:**
Simula un evento SQS para probar el procesamiento del agente.
```bash
make run-agent

```


### 📂 Gestión de Archivos para Pruebas (Mock Images)

> **Nota:** Por motivos de optimización y peso del repositorio, las imágenes de prueba utilizadas para simular descargas **no están incluidas** en el control de versiones.

Si deseas ejecutar las pruebas locales del Agente de IA (`make run-agent`), deberás crear manualmente las siguientes carpetas y agregar imágenes de muestra (`.jpg` o `.png`) en ellas:

1. **Crear directorios:**
   ```bash
   mkdir -p tests/ai-agent/mock_images/descargas_admin
   mkdir -p tests/ai-agent/mock_images/descargas_ig

---


4. **Limpiar entorno:**
Elimina carpetas `node_modules`, resultados temporales e imágenes docker.
```bash
make clean-all

```



---

## ☁️ Despliegue (CI/CD Manual)El despliegue está totalmente automatizado mediante el script `deploy.sh`. Este script maneja la creación de infraestructura con Terraform y el despliegue de funciones con Serverless Framework.

**Pasos que realiza el script:**

1. Carga variables de entorno desde `.env`.
2. Inicializa y aplica la infraestructura con **Terraform**.
3. Instala dependencias de producción para cada microservicio (Lambda) de forma optimizada.
4. Despliega las funciones usando **Serverless Framework**.
5. Limpia las dependencias locales (`node_modules`) para mantener el repo limpio.

**Comando de despliegue:**

```bash
./deploy.sh

```

---

## 📦 Tecnologías Utilizadas* **Lenguaje:** JavaScript (Node.js)
* **Cloud (AWS):** Lambda, DynamoDB, S3, SQS, SNS, SSM Parameter Store.
* **IaC:** Terraform & Serverless Framework.
* **AI:** Google Gemini (Generative AI).
* **Scraping:** Cheerio, Axios.
* **Contenedores:** Docker (para simulación local).

---

## 👥 Autores y Créditos**Desarrollado por:**

* González Mejía Christian
* Herrera Barrón Yareli
* Mañoso Angeles Jesus
* Martinez Martinez Adrian
* Torres Alvarez Angel

**Institución:** Unidad Profesional Interdisciplinaria de Ingeniería y Ciencias Sociales y Administrativas (UPIICSA) - Instituto Politécnico Nacional (IPN).
