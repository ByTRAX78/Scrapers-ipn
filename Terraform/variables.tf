variable "aws_region" {
  default = "us-east-2"
}

variable "project_name" {
  default = "scrapers-ipn"
}

variable "s3_bucket_name" {
  default = "proyectotitulacionstoragee3483-dev"
}
variable "dynamodb_table_name_posttag" {
  default = "PostTag-73rupq2k45axtkntnx3izozsli-dev"
}

variable "dynamodb_table_name" {
  default = "Post-73rupq2k45axtkntnx3izozsli-dev"
}
variable "dynamodb_table_name_user" {
  default = "User-73rupq2k45axtkntnx3izozsli-dev"
}

variable "dynamodb_table_name_notification" {
  default = "Notifications-73rupq2k45axtkntnx3izozsli-dev"
}

variable "sns_platform_application_arn" {
  default = "arn:aws:sns:us-east-2:961852293418:app/GCM/ProyTitulacionApp"
}

variable "sns_topic_arn" {
  default = "arn:aws:sns:us-east-2:961852293418:NewPostsTopic"
}

variable "rapid_api_key" {}
variable "gemini_api_key" {}