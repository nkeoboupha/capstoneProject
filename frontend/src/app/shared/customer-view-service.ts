import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AccountResponse } from './account-response';
import { UserResponse } from './user-response';
import { AccountCredentials } from './account-credentials';

@Service()
export class CustomerViewService {
    private http = inject(HttpClient);
    private url = 'http://localhost:8080/api/v1';


    getAllCustomers(username: string, password: string){
        let headers = new HttpHeaders();
        headers = headers.set("Username", username);
        headers = headers.set("Password", password);

        return this.http.get<UserResponse[]>(`${this.url}/users/customers`, {headers: headers});
    }
    getAllAccounts(username: string, password: string){
        let headers = new HttpHeaders();
        headers = headers.set("Username", username);
        headers = headers.set("Password", password);

        return this.http.get<AccountResponse[]>(`${this.url}/accounts`, {headers: headers});
    }
}
