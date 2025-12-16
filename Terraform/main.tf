provider "aws" {
  region = var.aws_region
}

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

module "workspace" {
  source = "./workspace"
  project_name = var.project_name
}

module "global" {
  source = "./global"
  project_name                = var.project_name
  sqs_queue_url               = module.workspace.sqs_queue_url
  sqs_queue_arn               = module.workspace.sqs_queue_arn
  s3_bucket_name              = var.s3_bucket_name
  dynamodb_table_name         = var.dynamodb_table_name
  dynamodb_table_name_posttag = var.dynamodb_table_name_posttag
  rapid_api_key               = var.rapid_api_key
  gemini_api_key              = var.gemini_api_key
  dynamodb_table_name_user     = var.dynamodb_table_name_user
  sns_platform_application_arn = var.sns_platform_application_arn
  sns_topic_arn                = var.sns_topic_arn
  dynamodb_table_name_notification = var.dynamodb_table_name_notification
}