resource "aws_ssm_parameter" "agent_sqs_arn" {
  name  = "/${var.project_name}/agent/SQS_QUEUE_ARN"
  type  = "String"
  value = var.sqs_queue_arn
}

resource "aws_ssm_parameter" "agent_env_table" {
  name  = "/${var.project_name}/agent/DYNAMODB_TABLE_NAME"
  type  = "String"
  value = var.dynamodb_table_name
}

resource "aws_ssm_parameter" "agent_env_table_posttag" {
  name  = "/${var.project_name}/agent/DYNAMODB_TABLE_NAME_POSTTAG"
  type  = "String"
  value = var.dynamodb_table_name_posttag
}

resource "aws_ssm_parameter" "agent_env_gemini" {
  name  = "/${var.project_name}/agent/GEMINI_API_KEY"
  type  = "SecureString"
  value = var.gemini_api_key
}

resource "aws_ssm_parameter" "agent_env_s3" {
  name  = "/${var.project_name}/agent/S3_BUCKET_NAME"
  type  = "String"
  value = var.s3_bucket_name
}