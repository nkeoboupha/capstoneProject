package org.example.controller;
import java.util.List;

import org.example.controller.dto.AccountCredentials;
import org.example.controller.dto.RegisterRequest;
import org.example.controller.dto.UserResponse;
import org.example.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@CrossOrigin
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<UserResponse> registerUser(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerUser(request));
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> loginUser(@Valid @RequestBody AccountCredentials credentials) {
        return ResponseEntity.status(HttpStatus.OK).body(userService.login(credentials));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@RequestHeader String username, @RequestHeader String password, @PathVariable Integer id) {
        AccountCredentials credentials = new AccountCredentials(username, password);
        return ResponseEntity.status(HttpStatus.OK).body(userService.getUserById(credentials, id));
    }

    @GetMapping("/customers")
    public ResponseEntity<List<UserResponse>> getAllCustomers(@RequestHeader String username, @RequestHeader String password) {
        AccountCredentials credentials = new AccountCredentials(username, password);
        return ResponseEntity.status(HttpStatus.OK).body(userService.getAllCustomers(credentials));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_CONTENT)
    public String handleBadData(IllegalArgumentException iae) {
        return iae.getMessage();
    }
}
