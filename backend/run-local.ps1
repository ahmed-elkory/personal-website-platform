$ErrorActionPreference = "Stop"

# Move to the backend directory
Set-Location $PSScriptRoot

# Start Spring Boot using the Maven Wrapper
.\mvnw.cmd spring-boot:run