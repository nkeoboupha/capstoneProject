# Capstone Project

### Description

Using Spring Boot, create a REST Web App that simulates banking transactions. Deploy the Spring Boot Banking App to AWS and create a frontend for user interactions with either React or Angular.
### Requirements
- [ ]  Customers of the bank should be able to register with a username and password, and apply to open an account
- [ ] All interaction by the user should be done through the controller via HTTP Requests, following REST constraints
- [ ] Customers should be able to apply for joint accounts (share accounts with other users)
- [ ] Once the account is open, customers should be able to withdraw, deposit, and transfer funds between accounts.
	- [ ] All basic validation should be done, such as preventing users from trying to input negative amounts, overdrawing from accounts, etc.
- [ ] Employees of the bank should be able to view all of their customers' information. This includes: 
	- [ ] Account information
	- [ ] Account balances
	- [ ] Personal information 
	- [ ] Employees should also be able to approve/deny open applications for accounts
- [ ] Bank admins should be able to view and edit all accounts. This includes: 
	- [ ] Approving/denying accounts
	- [ ] Withdrawing
	- [ ] depositing
	- [ ] transferring from ALL accounts
	- [ ] Cancelling accounts


- [ ] Create a frontend for the Spring Boot Banking App using either React or Angular
-  [ ] Deploy the frontend to an S3 bucket
- [ ] Dockerize the backend and deploy it to an EC2 instance
- [ ] Create a CICD Jenkins pipeline to automate the deployment of the frontend and backend to the cloud