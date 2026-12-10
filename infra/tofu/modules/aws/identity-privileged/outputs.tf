output "issuer" {
  description = "Set as OIDC_PRIVILEGED_ISSUER on the platform API."
  value       = "https://cognito-idp.${data.aws_region.current.region}.amazonaws.com/${aws_cognito_user_pool.this.id}"
}

output "user_pool_id" {
  value = aws_cognito_user_pool.this.id
}

output "client_ids" {
  value = { for k, c in aws_cognito_user_pool_client.this : k => c.id }
}

output "hosted_url" {
  value = "https://${var.prefix_domain}.auth.${data.aws_region.current.region}.amazoncognito.com"
}
