import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RegisterRequest } from './register-request';
import { UserResponse } from './user-response';

@Service()
export class RegisterService {
    private http = inject(HttpClient);
    private url = 'http://localhost:8080/api/v1/users';

    register(registerRequest: RegisterRequest){
        return this.http.post<UserResponse>(this.url, registerRequest);
    }
}
