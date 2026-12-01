# Ansible PERN Deployment

Course project 207 from the Ondia AWS and DevOps archive. This implementation deploys a React Todo UI, a Node.js API, and PostgreSQL on three EC2 instances. Nginx serves the UI and proxies API requests to the API's private IP. The database uses a named Docker volume.

## Local demo

Run `docker compose up --build -d` and open `http://localhost:3000`. Add, edit, and delete a task. Check the API and database connection with `curl --fail http://localhost:3000/api/health`. Stop with `docker compose down`. The Compose credentials are for this loopback-only demo.

## EC2 deployment

- Create an Amazon Linux 2023 x86-64 EC2 instance for each tier. Tag all three `Project=pern-lab`, and tag each `Tier=database`, `Tier=api`, or `Tier=web`. Keep them in the same VPC and reachable from the Ansible control node.
- Allow TCP 22 only from the control node or your trusted network. Permit TCP 5432 on the database only from the API security group, and TCP 5000 on the API only from the web security group. Allow TCP 3000 on the web from your demo client CIDR. Keep the demo UI restricted because it has no user authentication.
- Configure AWS credentials with EC2 discovery access on the controller, and install Ansible, boto3, and botocore there. The inventory uses public IPs for SSH. For a controller inside the VPC, change the inventory to use `private_ip_address`.
- Verify the EC2 SSH host keys out of band and enroll them in the controller's known_hosts before running Ansible.

From the `ansible` directory:

```sh
ansible-galaxy collection install -r requirements.yml
ansible-inventory --graph
ansible-vault create vault.yml
```

Add `pern_db_password` to the encrypted file as a quoted random password. Apply one of these course variants to a fresh deployment:

```sh
# Roles-based
ansible-playbook site.yml --private-key /path/to/your-key.pem --ask-vault-pass -e @vault.yml

# Combined playbook without roles
ansible-playbook combined.yml --private-key /path/to/your-key.pem --ask-vault-pass -e @vault.yml

# Separate playbooks, in dependency order
for tier in database api web; do
  ansible-playbook "$tier.yml" --private-key /path/to/your-key.pem --ask-vault-pass -e @vault.yml || break
done
```

Open the web instance on port 3000 and verify add, edit, list, and delete. Run the same playbook again and verify that an existing task is still present. PostgreSQL uses the initial password when initializing the volume. Rotate the database role password in PostgreSQL before changing credentials for an existing deployment.

Only the demo client should access the web port. When finished, terminate the lab EC2 instances if you no longer need them.
