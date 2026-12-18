import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from './api-url';
import { Account, Credentials } from './bank';

@Service()
export class ApplicationDecisionService {
    private http = inject(HttpClient);
    private url = `${API}/accounts`;

    approve(accountCredentials: Credentials, accountId : number){
        return this.http.post<Account>(`${this.url}/${accountId}/approvals`, accountCredentials);
    }
    deny(accountCredentials: Credentials, accountId : number){
        return this.http.post<Account>(`${this.url}/${accountId}/denials`, accountCredentials);
    }
}
