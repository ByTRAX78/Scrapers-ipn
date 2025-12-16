resource "aws_ssm_parameter" "scraper_env_s3" {
  name  = "/${var.project_name}/scraper/S3_BUCKET_NAME"
  type  = "String"
  value = var.s3_bucket_name
}

resource "aws_ssm_parameter" "scraper_env_sqs" {
  name  = "/${var.project_name}/scraper/SQS_QUEUE_URL"
  type  = "String"
  value = var.sqs_queue_url
}

resource "aws_ssm_parameter" "scraper_env_rapid_key" {
  name  = "/${var.project_name}/scraper/API_KEY_RAPID"
  type  = "SecureString"
  value = var.rapid_api_key
}