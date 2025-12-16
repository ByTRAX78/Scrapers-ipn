MASTER_IMAGE_NAME := monorepo-lambdas-base

.PHONY: build run-scraper run-agent clean-all deploy-all

build:
	@echo "Construyendo la imagen base..."
	docker build -t $(MASTER_IMAGE_NAME) .

run-scraper: build
	@echo "Ejecutando Scraper Lambda en local..."
	cd scrapers-maining && $(MAKE) run-local IMAGE=$(MASTER_IMAGE_NAME)

run-agent: build
	@echo "Ejecutando AI Agent Lambda en local..."
	cd ai-agent && $(MAKE) run-local IMAGE=$(MASTER_IMAGE_NAME)

clean-all:
	@echo "🧹 Limpiando todo..."
	docker rmi $(MASTER_IMAGE_NAME) || true
	rm -rf scrapers-maining/resultados
	rm -rf scrapers-maining/node_modules
	rm -rf ai-agent/node_modules
	rm -rf administrator/node_modules
	rm -rf manage-user-subscription/node_modules
	rm -rf notification-trigger/node_modules
	rm -rf .serverless
	rm -rf node_modules

deploy-all:
	@echo "🚀 Iniciando despliegue a AWS..."
	./deploy.sh