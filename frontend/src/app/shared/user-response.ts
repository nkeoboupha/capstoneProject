export interface UserResponse{
    userId: number;
    username: string;
    password: string;
    fname: string;
    lname: string;
    userType: "CUSTOMER" | "EMPLOYEE" | "ADMIN";
}