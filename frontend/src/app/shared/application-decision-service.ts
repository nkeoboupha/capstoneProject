import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AccountCredentials } from './account-credentials';
import { AccountResponse } from './account-response';

@Service()
export class ApplicationDecisionService {
    private http = inject(HttpClient);
    private url = "http://localhost:8080/api/v1/accounts";

    approve(accountCredentials: AccountCredentials, accountId : number){
        return this.http.post<AccountResponse>(`${this.url}/${accountId}/approvals`, accountCredentials);
    }
    deny(accountCredentials: AccountCredentials, accountId : number){
        return this.http.post<AccountResponse>(`${this.url}/${accountId}/denials`, accountCredentials);
    }
}
