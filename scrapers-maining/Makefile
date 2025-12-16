IMAGE := $(IMAGE)
OUTPUT_DIR := resultados
HANDLER_PATH := scrapers-maining/index.js

.PHONY: run-local clean

run-local:
	mkdir -p $(OUTPUT_DIR)
	# MSYS_NO_PATHCONV=1 evita que Git Bash intente convertir la ruta, dejando que Docker la maneje
	# Se añade una barra extra al inicio de $(pwd) para compatibilidad con Windows
	docker run -it --rm \
		--entrypoint "" \
		--name scraper-local \
		-v "/$$(pwd)/$(OUTPUT_DIR)":/tmp \
		-e ENV=local \
		$(IMAGE) \
		node -e 'require("./$(HANDLER_PATH)").handler({ "action": "full_scan" }).then(console.log).catch(console.error);'

clean:
	rm -rf $(OUTPUT_DIR)