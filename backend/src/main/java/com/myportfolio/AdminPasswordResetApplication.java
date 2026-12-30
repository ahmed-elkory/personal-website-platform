package com.myportfolio;

import com.myportfolio.user.AdminProvisioningService;
import jakarta.validation.ConstraintViolationException;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.dao.DataIntegrityViolationException;

import java.io.Console;
import java.util.Arrays;

public class AdminPasswordResetApplication {

    public static void main(String[] args) {

        System.setProperty(
                "spring.devtools.restart.enabled",
                "false"
        );

        Console console = System.console();

        if (console == null) {
            System.err.println(
                    "An interactive console is required. " +
                            "Run this command directly from PowerShell."
            );
            System.exit(1);
            return;
        }

        int exitCode = 0;

        try (ConfigurableApplicationContext context =
                     new SpringApplicationBuilder(BackendApplication.class)
                             .web(WebApplicationType.NONE)
                             .run(args)) {

            char[] password = null;
            char[] confirmation = null;

            try {
                console.printf(
                        "%n=== MyPortfolio Admin Password Reset ===%n%n"
                );

                AdminProvisioningService provisioningService =
                        context.getBean(AdminProvisioningService.class);

                String email = console.readLine(
                        "Administrator email: "
                );

                password = console.readPassword(
                        "New administrator password: "
                );

                confirmation = console.readPassword(
                        "Confirm new administrator password: "
                );

                if (password == null || confirmation == null) {
                    throw new IllegalArgumentException(
                            "Password input was interrupted."
                    );
                }

                if (!Arrays.equals(password, confirmation)) {
                    throw new IllegalArgumentException(
                            "Passwords do not match."
                    );
                }

                provisioningService.resetAdminPassword(
                        email,
                        new String(password)
                );

                console.printf(
                        "%nAdministrator password updated successfully.%n"
                );

            } catch (
                    IllegalArgumentException |
                    IllegalStateException |
                    ConstraintViolationException |
                    DataIntegrityViolationException exception
            ) {
                console.printf(
                        "%nPassword reset failed: %s%n",
                        exception.getMessage()
                );

                exitCode = 1;

            } finally {
                if (password != null) {
                    Arrays.fill(password, '\0');
                }

                if (confirmation != null) {
                    Arrays.fill(confirmation, '\0');
                }
            }

        } catch (Exception exception) {
            System.err.println(
                    "Admin password reset application encountered an error:"
            );

            exception.printStackTrace();

            exitCode = 1;
        }

        if (exitCode != 0) {
            System.exit(exitCode);
        }
    }
}
