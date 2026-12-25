#!/bin/bash
set -euo pipefail

# Runappi Deployment Script
# This script helps deploy the application to GCP

echo "=== Runappi Deployment Script ==="
echo ""

# Check if terraform.tfvars is configured
if grep -q '^project_id = ""$' terraform.tfvars; then
  echo "❌ Error: terraform.tfvars is not configured"
  echo "Please edit terraform.tfvars and set your GCP project_id and ssh_public_key"
  exit 1
fi

# Check if database credentials are set
if ! grep -q '^db_password' terraform.tfvars; then
  echo "❌ Error: Database credentials not set in terraform.tfvars"
  echo "Please add db_name, db_user, and db_password to terraform.tfvars"
  exit 1
fi

echo "✓ Configuration file looks good"
echo ""

# Step 1: Terraform
echo "Step 1: Deploying infrastructure with Terraform"
read -p "Do you want to run terraform apply? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  terraform init
  terraform apply
  echo "✓ Infrastructure deployed"
else
  echo "Skipping terraform apply"
fi
echo ""

# Get the VM IP
VM_IP=$(terraform output -raw vm_external_ip 2>/dev/null || echo "")
if [[ -z "$VM_IP" ]]; then
  echo "❌ Error: Could not get VM IP. Has terraform been applied?"
  exit 1
fi

echo "✓ VM IP: $VM_IP"
echo ""

# Step 2: Build frontend
echo "Step 2: Building frontend"
cd frontend
npm install
npm run build
cd ..
echo "✓ Frontend built"
echo ""

# Step 3: Copy files to VM
echo "Step 3: Copying files to VM"
read -p "Copy files to VM at $VM_IP? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  # Create directories on VM
  ssh -o StrictHostKeyChecking=no runappi@$VM_IP "sudo mkdir -p /opt/runappi && sudo chown runappi:runappi /opt/runappi"
  
  # Copy API code
  scp -o StrictHostKeyChecking=no -r api/ runappi@$VM_IP:/opt/runappi/
  
  # Copy deployment scripts
  scp -o StrictHostKeyChecking=no -r deploy/ runappi@$VM_IP:/opt/runappi/
  
  # Copy frontend
  scp -o StrictHostKeyChecking=no -r frontend/dist/ runappi@$VM_IP:/opt/runappi/frontend/
  
  echo "✓ Files copied to VM"
else
  echo "Skipping file copy"
fi
echo ""

# Step 4: Install and configure on VM
echo "Step 4: Installing and configuring on VM"
read -p "Run installation script on VM? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  # Get database URL from terraform output
  DB_URL=$(terraform output -raw database_url_local 2>/dev/null || echo "")
  
  if [[ -z "$DB_URL" ]]; then
    echo "❌ Error: Could not get database URL from terraform output"
    exit 1
  fi
  
  ssh -o StrictHostKeyChecking=no runappi@$VM_IP "cd /opt/runappi && DATABASE_URL='$DB_URL' sudo bash deploy/install-api.sh"
  
  echo "✓ Installation complete"
else
  echo "Skipping installation"
fi
echo ""

echo "=== Deployment Complete ==="
echo "Access your application at: http://$VM_IP"
echo "API health check: http://$VM_IP/health"
