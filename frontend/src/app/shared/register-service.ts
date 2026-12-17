import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RegisterRequest } from './register-request';
import { User } from '../models/bank';

@Service()
export class RegisterService {
    private http = inject(HttpClient);
    private url = '/api/v1/users';

    register(registerRequest: RegisterRequest){
        return this.http.post<User>(this.url, registerRequest);
    }
}
