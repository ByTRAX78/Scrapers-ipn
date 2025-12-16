variable "project_name" {}

resource "aws_sqs_queue" "scrapers_queue" {
  name                       = "${var.project_name}-queue"
  visibility_timeout_seconds = 300
  message_retention_seconds  = 86400
}

output "sqs_queue_url" {
  value = aws_sqs_queue.scrapers_queue.id
}

output "sqs_queue_arn" {
  value = aws_sqs_queue.scrapers_queue.arn
}