package com.shanaka.Jewellery_store;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@SpringBootApplication
public class JewelleryStoreApplication {

	public static void main(String[] args) {
		SpringApplication.run(JewelleryStoreApplication.class, args);
	}

}
