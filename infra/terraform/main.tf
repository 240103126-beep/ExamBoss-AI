terraform {
  required_version = ">= 1.9.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  # Configure encrypted S3 backend and use_lockfile=true in deployment/backend.hcl.
  # No cloud resources are created by this repository without an explicit plan/apply.
  backend "s3" {}
}
provider "aws" { region = var.region }
variable "region" { type = string, default = "eu-central-1" }
variable "name" { type = string, default = "learnly" }
variable "admin_cidrs" { type = list(string) }
variable "github_oidc_provider_arn" { type = string }
resource "aws_ecr_repository" "app" {
  name = var.name
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration { scan_on_push = true }
  encryption_configuration { encryption_type = "AES256" }
}
resource "aws_s3_bucket" "uploads" { bucket_prefix = "learnly-private-uploads-" }
resource "aws_s3_bucket_public_access_block" "uploads" {
  bucket = aws_s3_bucket.uploads.id
  block_public_acls = true
  block_public_policy = true
  ignore_public_acls = true
  restrict_public_buckets = true
}
resource "aws_s3_bucket_versioning" "uploads" {
  bucket = aws_s3_bucket.uploads.id
  versioning_configuration { status = "Enabled" }
}
resource "aws_s3_bucket_server_side_encryption_configuration" "uploads" {
  bucket = aws_s3_bucket.uploads.id
  rule { apply_server_side_encryption_by_default { sse_algorithm = "AES256" } }
}
resource "aws_vpc" "main" { cidr_block = "10.42.0.0/16", enable_dns_hostnames = true }
data "aws_availability_zones" "available" { state = "available" }
resource "aws_subnet" "private" {
  count = 2
  vpc_id = aws_vpc.main.id
  cidr_block = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index)
  availability_zone = data.aws_availability_zones.available.names[count.index]
}
resource "aws_iam_role" "cluster" {
  name_prefix = "learnly-eks-"
  assume_role_policy = jsonencode({Version="2012-10-17", Statement=[{Effect="Allow", Principal={Service="eks.amazonaws.com"}, Action="sts:AssumeRole"}]})
}
resource "aws_iam_role_policy_attachment" "cluster" {
  role = aws_iam_role.cluster.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
}
resource "aws_eks_cluster" "main" {
  name = var.name
  role_arn = aws_iam_role.cluster.arn
  vpc_config {
    subnet_ids = aws_subnet.private[*].id
    endpoint_private_access = true
    endpoint_public_access = true
    public_access_cidrs = var.admin_cidrs
  }
  depends_on = [aws_iam_role_policy_attachment.cluster]
}
resource "aws_db_subnet_group" "db" { name_prefix = "learnly-", subnet_ids = aws_subnet.private[*].id }
resource "aws_security_group" "db" {
  name_prefix = "learnly-db-"
  vpc_id = aws_vpc.main.id
  ingress { from_port=5432, to_port=5432, protocol="tcp", security_groups=[aws_eks_cluster.main.vpc_config[0].cluster_security_group_id] }
}
resource "aws_db_instance" "db" {
  identifier_prefix = "learnly-"
  engine = "postgres"
  instance_class = "db.t4g.micro"
  allocated_storage = 20
  db_name = "learnly"
  username = "learnly_admin"
  manage_master_user_password = true
  storage_encrypted = true
  backup_retention_period = 7
  deletion_protection = true
  skip_final_snapshot = false
  final_snapshot_identifier = "learnly-final-snapshot"
  publicly_accessible = false
  db_subnet_group_name = aws_db_subnet_group.db.name
  vpc_security_group_ids = [aws_security_group.db.id]
}
output "registry" { value = aws_ecr_repository.app.repository_url }
output "cluster" { value = aws_eks_cluster.main.name }
output "database_endpoint" { value = aws_db_instance.db.address }
output "uploads_bucket" { value = aws_s3_bucket.uploads.bucket }
