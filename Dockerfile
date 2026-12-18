# Runtime only: the jar is built beforehand (by Jenkins, or `mvn package` locally)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Run as a non-root user
RUN addgroup -S spring && adduser -S spring -G spring
USER spring

COPY target/*.jar app.jar

EXPOSE 8080

# Size the heap from the container's memory limit instead of hardcoding -Xmx
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]