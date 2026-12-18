import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from './api-url';
import { RegisterRequest } from './register-request';
import { User } from './bank';

@Service()
export class RegisterService {
    private http = inject(HttpClient);
    private url = `${API}/users`;

    register(registerRequest: RegisterRequest){
        return this.http.post<User>(this.url, registerRequest);
    }
}
