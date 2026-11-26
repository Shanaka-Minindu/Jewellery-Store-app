package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.UserReqDto;
import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.model.UserPrincipal;
import com.shanaka.Jewellery_store.model.UserResponseDto;
import com.shanaka.Jewellery_store.service.JwtService;
import com.shanaka.Jewellery_store.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    AuthenticationManager authenticationManager;

    @PostMapping("/register")
    public ResponseEntity<UserResponseDto> userRegister(@RequestBody UserReqDto userReqDto){
        System.out.println("called");
        System.out.println(userReqDto);
        User user = userService.registerUser(userReqDto.getFirstName(),userReqDto.getLastName(),userReqDto.getEmail(),userReqDto.getPassword());

        String accessToken = jwtService.generateToken(Math.toIntExact(user.getId()),user.getEmail(),user.getRole());
        String refreshToken = jwtService.generateRefreshToken(Math.toIntExact(user.getId()),user.getEmail(),user.getRole());

        UserResponseDto userResponseDto = UserResponseDto.builder()
                .role(user.getRole())
                .token(accessToken)
                .refreshToken(refreshToken)
                .email(user.getEmail())
                .message("User Registration Success")
                .build();
        return new ResponseEntity<>(userResponseDto, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponseDto> userLogin(@RequestBody UserReqDto userReqDto){
        Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(userReqDto.getEmail(),userReqDto.getPassword()));

        if(authentication.isAuthenticated()){
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

            String email = userPrincipal.getUser().getEmail();
            Role role = userPrincipal.getUser().getRole();
            Integer userId = Math.toIntExact(userPrincipal.getUser().getId());

            String assessToken = jwtService.generateToken(userId,email,role);
            String refreshToken = jwtService.generateRefreshToken(userId,email,role);

            UserResponseDto userResponseDto = UserResponseDto.builder()
                    .role(role)
                    .message("Login Success")
                    .email(email)
                    .refreshToken(refreshToken)
                    .token(assessToken)
                    .build();
            return new  ResponseEntity<>(userResponseDto, HttpStatus.OK);
        }
        throw new RuntimeException("Please check your credentials");
    }

}
