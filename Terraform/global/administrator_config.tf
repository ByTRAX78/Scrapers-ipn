resource "aws_ssm_parameter" "administrator_env_table" {
  name  = "/${var.project_name}/administrator/DYNAMODB_TABLE_NAME"
  type  = "String"
  value = var.dynamodb_table_name
}

resource "aws_ssm_parameter" "administrator_env_s3" {
  name  = "/${var.project_name}/administrator/S3_BUCKET_NAME"
  type  = "String"
  value = var.s3_bucket_name
}