import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Account, User } from '../models/bank';

@Service()
export class CustomerViewService {
    private http = inject(HttpClient);
    private url = '/api/v1';


    getAllCustomers(username: string, password: string){
        let headers = new HttpHeaders();
        headers = headers.set("Username", username);
        headers = headers.set("Password", password);

        return this.http.get<User[]>(`${this.url}/users/customers`, {headers: headers});
    }
    getAllAccounts(username: string, password: string){
        let headers = new HttpHeaders();
        headers = headers.set("Username", username);
        headers = headers.set("Password", password);

        return this.http.get<Account[]>(`${this.url}/accounts`, {headers: headers});
    }
}
