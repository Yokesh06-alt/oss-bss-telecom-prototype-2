package com.telecom.ossbss;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableAsync
@EnableScheduling
public class OssBssApplication {

    public static void main(String[] args) {
        SpringApplication.run(OssBssApplication.class, args);
    }
}
