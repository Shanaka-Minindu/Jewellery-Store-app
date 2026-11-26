package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.User;

import com.shanaka.Jewellery_store.model.UserPrincipal;
import com.shanaka.Jewellery_store.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MyUserDetailsService implements UserDetailsService {

    private final UserRepo userRepo; // Using 'final' works cleanly with @RequiredArgsConstructor

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepo.findByEmail(email);
        if(user==null){
            throw new UsernameNotFoundException("This user not found");
        }
        return new UserPrincipal(user);
    }
}
