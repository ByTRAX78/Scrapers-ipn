data "aws_dynamodb_table" "posts_table" {
  name = var.dynamodb_table_name
}

resource "aws_ssm_parameter" "platform_app_arn" {
  name  = "/scrapers-ipn/notifications/PLATFORM_APP_ARN"
  type  = "String"
  value = var.sns_platform_application_arn
}

resource "aws_ssm_parameter" "topic_arn" {
  name  = "/scrapers-ipn/notifications/TOPIC_ARN"
  type  = "String"
  value = var.sns_topic_arn
}

resource "aws_ssm_parameter" "user_table_name" {
  name  = "/scrapers-ipn/notifications/USER_TABLE_NAME"
  type  = "String"
  value = var.dynamodb_table_name_user
}

resource "aws_ssm_parameter" "post_stream_arn" {
  name  = "/scrapers-ipn/notifications/POST_STREAM_ARN"
  type  = "String"
  value = data.aws_dynamodb_table.posts_table.stream_arn
}

resource "aws_ssm_parameter" "notification_table_name" {
  name  = "/scrapers-ipn/notifications/NOTIFICATION_TABLE_NAME"
  type  = "String"
  value = var.dynamodb_table_name_notification
}