export interface UserResponse{
    userId: number;
    username: string;
    fname: string;
    lname: string;
    userType: "CUSTOMER" | "EMPLOYEE" | "ADMIN";
}