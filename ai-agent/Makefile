IMAGE := $(IMAGE)
HANDLER_PATH := ai-agent/index.js


LOCAL_TEST_EVENT := ../tests/ai-agent/mock_sqs_event.json
LOCAL_IMAGES_DIR := ../tests/ai-agent/mock_images


CONTAINER_TEST_EVENT := /tmp/mock_event.json
CONTAINER_IMAGES_DIR := /tmp

.PHONY: run-local clean

run-local:
	docker run -it --rm \
		--entrypoint "" \
		--name ai-agent-local \
		-e ENV=local \
		-v "/$$(pwd)/$(LOCAL_TEST_EVENT)":$(CONTAINER_TEST_EVENT) \
		-v "/$$(pwd)/$(LOCAL_IMAGES_DIR)":$(CONTAINER_IMAGES_DIR) \
		$(IMAGE) \
		node -e 'const event = require("$(CONTAINER_TEST_EVENT)"); require("./$(HANDLER_PATH)").handler(event).then(console.log).catch(console.error);'

clean:
	@echo "Limpieza completada para ai-agent."